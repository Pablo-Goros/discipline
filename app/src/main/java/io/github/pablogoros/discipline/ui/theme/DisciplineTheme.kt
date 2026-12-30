package io.github.pablogoros.discipline.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp

internal object DisciplineSpacing {
    val extraSmall = 4.dp
    val small = 8.dp
    val medium = 16.dp
    val large = 24.dp
}

private val DisciplineShapes = Shapes(
    extraSmall = RoundedCornerShape(4.dp),
    small = RoundedCornerShape(8.dp),
    medium = RoundedCornerShape(12.dp),
    large = RoundedCornerShape(16.dp),
    extraLarge = RoundedCornerShape(24.dp),
)

@Composable
internal fun DisciplineTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = disciplineColorScheme(),
        typography = DisciplineTypography,
        shapes = DisciplineShapes,
        content = content,
    )
}
