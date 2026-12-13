package com.carclock.auto.video

import android.app.Presentation
import android.content.Context
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Display
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.Surface
import android.view.View
import android.view.WindowManager
import androidx.activity.OnBackPressedDispatcher
import androidx.activity.OnBackPressedDispatcherOwner
import androidx.activity.setViewTreeOnBackPressedDispatcherOwner
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.ComposeView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.ViewModelStore
import androidx.lifecycle.ViewModelStoreOwner
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.lifecycle.setViewTreeViewModelStoreOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner

/**
 * Private [VirtualDisplay] + [Presentation] that renders a Jetpack Compose UI straight into
 * [VideoEncoder]'s input surface and accepts touch / key events forwarded from the car head unit.
 */
class ProjectionDisplay(
    private val context: Context,
    val width: Int,
    val height: Int,
    val densityDpi: Int,
    surface: Surface,
    private val content: @Composable () -> Unit,
) {
    private val main = Handler(Looper.getMainLooper())
    private val display: VirtualDisplay
    private var presentation: CarPresentation? = null

    init {
        val dm = context.getSystemService(DisplayManager::class.java)
        display = dm.createVirtualDisplay(
            "CarClockAuto",
            width,
            height,
            densityDpi,
            surface,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_PRESENTATION or DisplayManager.VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY,
        )
    }

    /** Must be called on the main thread. */
    fun show() {
        val p = CarPresentation(context, display.display, content)
        p.show()
        presentation = p
    }

    fun invalidate() {
        main.post {
            presentation?.window?.decorView?.invalidate()
        }
    }

    /** Detaches the video encoder surface so another VirtualDisplay (screen mirror) can render to it. */
    fun detachSurface() {
        display.surface = null
    }

    /** Re-attaches the video encoder surface and triggers a fresh Compose redraw. */
    fun attachSurface(surface: Surface) {
        display.surface = surface
        presentation?.window?.decorView?.invalidate()
    }

    fun dispatchTouch(event: MotionEvent) {
        main.post {
            presentation?.window?.decorView?.dispatchTouchEvent(event)
            event.recycle()
        }
    }

    fun dispatchKey(event: KeyEvent) {
        main.post {
            presentation?.window?.decorView?.dispatchKeyEvent(event)
        }
    }

    fun release() {
        main.post {
            presentation?.dismissSafely()
            presentation = null
            display.release()
        }
    }

    private class CarPresentation(
        outer: Context,
        display: Display,
        private val content: @Composable () -> Unit,
    ) : Presentation(outer, display),
        LifecycleOwner,
        SavedStateRegistryOwner,
        ViewModelStoreOwner,
        OnBackPressedDispatcherOwner {

        private val registry = LifecycleRegistry(this)
        private val savedState = SavedStateRegistryController.create(this)
        private val store = ViewModelStore()

        override val lifecycle: Lifecycle get() = registry
        override val savedStateRegistry: SavedStateRegistry get() = savedState.savedStateRegistry
        override val viewModelStore: ViewModelStore get() = store
        override val onBackPressedDispatcher = OnBackPressedDispatcher { super.onBackPressed() }

        override fun onCreate(savedInstanceState: Bundle?) {
            savedState.performRestore(savedInstanceState)
            super.onCreate(savedInstanceState)
            registry.currentState = Lifecycle.State.CREATED
            window?.addFlags(WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED)
            val view = ComposeView(context).apply { setContent(content) }
            val decor: View = window!!.decorView
            decor.setViewTreeLifecycleOwner(this)
            decor.setViewTreeSavedStateRegistryOwner(this)
            decor.setViewTreeViewModelStoreOwner(this)
            decor.setViewTreeOnBackPressedDispatcherOwner(this)
            setContentView(view)
        }

        override fun onStart() {
            super.onStart()
            registry.currentState = Lifecycle.State.RESUMED
        }

        override fun onStop() {
            registry.currentState = Lifecycle.State.CREATED
            super.onStop()
        }

        fun dismissSafely() {
            runCatching { dismiss() }
            registry.currentState = Lifecycle.State.DESTROYED
            store.clear()
        }
    }
}
