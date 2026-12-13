package com.carclock.auto.ui

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.carclock.auto.car.CarUiState

/**
 * Full-screen preview of [ClockCarScreen] on the phone with quick buttons to simulate
 * Parked vs. Driving and Day vs. Night car sensors.
 */
class CarPreviewActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(colorScheme = darkColorScheme(primary = Color(0xFF38BDF8))) {
                var driving by remember { mutableStateOf(false) }
                var night by remember { mutableStateOf(true) }

                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Color.Black)
                        .safeDrawingPadding(),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(Color(0xFF111827))
                            .padding(horizontal = 12.dp, vertical = 6.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        FilledTonalButton(
                            onClick = { driving = !driving },
                            colors = ButtonDefaults.filledTonalButtonColors(
                                containerColor = if (driving) Color(0xFFB45309) else Color(0xFF15803D),
                            ),
                        ) {
                            Text(if (driving) "Sim: Driving (tap for Park)" else "Sim: Parked (tap for Drive)")
                        }
                        FilledTonalButton(onClick = { night = !night }) {
                            Text(if (night) "Sim: Night" else "Sim: Day")
                        }
                        FilledTonalButton(onClick = { finish() }) {
                            Text("Close")
                        }
                    }

                    Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
                        ClockCarScreen(
                            state = CarUiState(
                                headUnitName = "Phone Preview",
                                drivingRestricted = driving,
                                nightMode = night,
                                speedKmh = if (driving) 64 else 0,
                            ),
                            onExitToCar = { finish() },
                        )
                    }
                }
            }
        }
    }
}
