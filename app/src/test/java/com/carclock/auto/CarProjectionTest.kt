package com.carclock.auto

import aap_protobuf.service.media.shared.message.InsetsOuterClass.Insets
import aap_protobuf.service.media.shared.message.MediaCodecTypeOuterClass.MediaCodecType
import aap_protobuf.service.media.shared.message.UiConfigOuterClass.BlendedUiConfig
import aap_protobuf.service.media.shared.message.UiConfigOuterClass.DisplayCutout
import aap_protobuf.service.media.shared.message.UiConfigOuterClass.NativeUiElement
import aap_protobuf.service.media.shared.message.UiConfigOuterClass.UiConfig
import aap_protobuf.service.media.shared.message.UiConfigOuterClass.UiRect
import aap_protobuf.service.media.sink.message.VideoCodecResolutionTypeOuterClass.VideoCodecResolutionType
import aap_protobuf.service.media.sink.message.VideoConfigurationOuterClass.VideoConfiguration
import aap_protobuf.service.media.sink.message.VideoFrameRateTypeOuterClass.VideoFrameRateType
import com.carclock.auto.car.CarClockSession
import com.carclock.auto.car.ProjectionLayout
import com.carclock.auto.car.TouchMapper
import org.junit.Assert.assertEquals
import org.junit.Test

class CarProjectionTest {

    @Test
    fun projectionLayoutCentersMargins() {
        val layout = ProjectionLayout.of(
            width = 1920,
            height = 1080,
            widthMargin = 0,
            heightMargin = 360,
            margins = null,
            insets = null,
        )
        assertEquals(1920, layout.visibleWidth)
        assertEquals(720, layout.visibleHeight)
        assertEquals(180, layout.marginTop)
        assertEquals(180, layout.marginBottom)
    }

    @Test
    fun projectionLayoutHonorsDisplayCutoutsAndBlendedNativeUiElements() {
        val ui = UiConfig.newBuilder()
            .setMargins(Insets.newBuilder().setLeft(40).setRight(40).setTop(0).setBottom(0))
            .setContentInsets(Insets.newBuilder().setTop(20))
            .setStableContentInsets(Insets.newBuilder().setBottom(32))
            // Left camera/bezel cutout inside visible [40..1240, 0..720] -> local [0..56, 200..520] -> left inset 56
            .addCutouts(
                DisplayCutout.newBuilder().setBounds(
                    UiRect.newBuilder().setLeft(40).setTop(200).setRight(96).setBottom(520),
                ),
            )
            // Top-center notch -> local [500..700, 0..48] -> top inset 48 (beats contentInsets.top = 20)
            .addCutouts(
                DisplayCutout.newBuilder().setBounds(
                    UiRect.newBuilder().setLeft(540).setTop(0).setRight(740).setBottom(48),
                ),
            )
            // Malformed full-screen cutout must be ignored rather than collapsing the viewport
            .addCutouts(
                DisplayCutout.newBuilder().setBounds(
                    UiRect.newBuilder().setLeft(0).setTop(0).setRight(1280).setBottom(720),
                ),
            )
            // Right OEM native bar element -> local [1160..1200, 80..640] -> right inset 40
            .setBlendedUiConfig(
                BlendedUiConfig.newBuilder().addNativeUiElements(
                    NativeUiElement.newBuilder()
                        .setElementType(1)
                        .setPosition(
                            UiRect.newBuilder().setLeft(1200).setTop(80).setRight(1240).setBottom(640),
                        ),
                ),
            )
            .build()

        val config = VideoConfiguration.newBuilder()
            .setCodecResolution(VideoCodecResolutionType.VIDEO_1280x720)
            .setUiConfig(ui)
            .build()

        val layout = ProjectionLayout.of(config, width = 1280, height = 720)
        assertEquals(40, layout.marginLeft)
        assertEquals(40, layout.marginRight)
        assertEquals(1200, layout.visibleWidth)
        assertEquals(56, layout.insetLeft)
        assertEquals(48, layout.insetTop)
        assertEquals(40, layout.insetRight)
        assertEquals(32, layout.insetBottom)
    }

    @Test
    fun touchMapperScalesPanelIntoVisibleArea() {
        val layout = ProjectionLayout(
            width = 1280,
            height = 720,
            marginLeft = 40,
            marginTop = 20,
            marginRight = 40,
            marginBottom = 20,
        )
        val mapper = TouchMapper(touchWidth = 600, touchHeight = 340, layout = layout)
        assertEquals(40f, mapper.mapX(0), 0.01f)
        assertEquals(640f, mapper.mapX(300), 0.01f)
        assertEquals(1240f, mapper.mapX(600), 0.01f)
        assertEquals(360f, mapper.mapY(170), 0.01f)
    }

    @Test
    fun chooseVideoConfigPrefersHighestH264WithinLimit() {
        val configs = listOf(
            VideoConfiguration.newBuilder()
                .setCodecResolution(VideoCodecResolutionType.VIDEO_800x480)
                .setFrameRate(VideoFrameRateType.VIDEO_FPS_30)
                .setVideoCodecType(MediaCodecType.MEDIA_CODEC_VIDEO_H264_BP)
                .build(),
            VideoConfiguration.newBuilder()
                .setCodecResolution(VideoCodecResolutionType.VIDEO_1280x720)
                .setFrameRate(VideoFrameRateType.VIDEO_FPS_30)
                .setVideoCodecType(MediaCodecType.MEDIA_CODEC_VIDEO_H264_BP)
                .build(),
            VideoConfiguration.newBuilder()
                .setCodecResolution(VideoCodecResolutionType.VIDEO_1920x1080)
                .setFrameRate(VideoFrameRateType.VIDEO_FPS_30)
                .setVideoCodecType(MediaCodecType.MEDIA_CODEC_VIDEO_H265)
                .build(),
        )
        assertEquals(1, CarClockSession.chooseVideoConfig(configs, preferred = listOf(0, 1, 2)))
    }
}
