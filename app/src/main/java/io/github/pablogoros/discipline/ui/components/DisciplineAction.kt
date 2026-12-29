package io.github.pablogoros.discipline.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import io.github.pablogoros.discipline.ui.theme.ActionTokens

internal enum class ActionVariant {
    Primary,
    Secondary,
    Destructive,
}

@Composable
internal fun DisciplineAction(
    label: String,
    onClick: () -> Unit,
    variant: ActionVariant,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    val palette = MaterialTheme.colorScheme
    val colors = when (variant) {
        ActionVariant.Primary -> ButtonDefaults.buttonColors(
            containerColor = palette.primary,
            contentColor = palette.onPrimary,
            disabledContainerColor = palette.secondaryContainer,
            disabledContentColor = palette.onSurfaceVariant,
        )

        ActionVariant.Secondary -> ButtonDefaults.outlinedButtonColors(
            contentColor = palette.primary,
            disabledContentColor = palette.onSurfaceVariant,
        )

        ActionVariant.Destructive -> ButtonDefaults.textButtonColors(
            contentColor = palette.error,
            disabledContentColor = palette.onSurfaceVariant,
        )
    }
    val border = if (variant == ActionVariant.Secondary) {
        BorderStroke(
            width = ActionTokens.outlineWidth,
            color = if (enabled) palette.primary else palette.outlineVariant,
        )
    } else {
        null
    }

    Button(
        onClick = onClick,
        modifier = modifier.sizeIn(
            minWidth = ActionTokens.minimumSize,
            minHeight = ActionTokens.minimumSize,
        ),
        enabled = enabled,
        shape = ActionTokens.shape,
        colors = colors,
        border = border,
        contentPadding = ActionTokens.contentPadding,
    ) {
        Text(
            text = label,
            style = ActionTokens.labelStyle,
            textAlign = TextAlign.Center,
        )
    }
}
