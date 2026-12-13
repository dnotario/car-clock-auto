package com.carclock.auto.car

/**
 * Live vehicle & projection state shared between [CarClockSession], the projected Compose UI,
 * and the phone companion screen.
 */
data class CarUiState(
    val headUnitName: String = "",
    val videoInfo: String = "",
    val drivingRestricted: Boolean = false,
    val nightMode: Boolean = true,
    val speedKmh: Int? = null,
    val gear: String? = null,
    val parkingBrakeOn: Boolean? = null,
)
