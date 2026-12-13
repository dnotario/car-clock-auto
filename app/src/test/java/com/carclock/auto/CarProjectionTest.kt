package com.carclock.auto

import aap_protobuf.service.media.shared.message.MediaCodecTypeOuterClass.MediaCodecType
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
