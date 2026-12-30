package io.github.pablogoros.discipline.ui.preview

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import io.github.pablogoros.discipline.R
import io.github.pablogoros.discipline.ui.components.ActionVariant
import io.github.pablogoros.discipline.ui.components.DisciplineAction
import io.github.pablogoros.discipline.ui.theme.ActionTokens
import io.github.pablogoros.discipline.ui.theme.DisciplineSpacing

private data class SampleSet(
    val weight: String = "",
    val reps: String = "",
) {
    val validationError: Int?
        get() {
            if (reps.isNotBlank() && (reps.trim().toIntOrNull() ?: 0) < 1) {
                return R.string.sample_reps_error
            }
            if (weight.isBlank()) return null
            val kilograms = weight.trim().replace(',', '.').toBigDecimalOrNull()
            return if (kilograms == null || kilograms.signum() < 0) {
                R.string.sample_weight_error
            } else {
                null
            }
        }
}

@Composable
internal fun SetEntrySample() {
    val sets = remember {
        mutableStateListOf(
            SampleSet(weight = "60", reps = "8"),
            SampleSet(weight = "62.5", reps = "6"),
            SampleSet(),
        )
    }

    Column(verticalArrangement = Arrangement.spacedBy(DisciplineSpacing.small)) {
        SetColumnHeaders()
        Surface(shape = MaterialTheme.shapes.medium, modifier = Modifier.fillMaxWidth()) {
            Column {
                sets.forEachIndexed { index, set ->
                    if (index > 0) HorizontalDivider()
                    SetEntryRow(
                        number = index + 1,
                        set = set,
                        onUpdate = { sets[index] = it },
                    )
                    val error = set.validationError
                    if (error != null) {
                        Text(
                            text = stringResource(error),
                            color = MaterialTheme.colorScheme.error,
                            style = MaterialTheme.typography.bodySmall,
                            modifier = Modifier
                                .padding(horizontal = DisciplineSpacing.medium)
                                .padding(bottom = DisciplineSpacing.small)
                                .semantics { liveRegion = LiveRegionMode.Polite },
                        )
                    }
                }
            }
        }
    }
    DisciplineAction(
        label = stringResource(R.string.add_set),
        onClick = { sets.add(SampleSet()) },
        variant = ActionVariant.Secondary,
        modifier = Modifier.fillMaxWidth(),
    )
}

@Composable
private fun SetColumnHeaders() {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = DisciplineSpacing.small),
        horizontalArrangement = Arrangement.spacedBy(DisciplineSpacing.small),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        SetColumnHeading(stringResource(R.string.set_number_header), Modifier.width(ActionTokens.minimumSize))
        SetColumnHeading(stringResource(R.string.kg_header), Modifier.weight(1f))
        SetColumnHeading(stringResource(R.string.reps), Modifier.weight(1f))
    }
}

@Composable
private fun SetColumnHeading(label: String, modifier: Modifier) {
    Text(
        text = label,
        modifier = modifier,
        style = MaterialTheme.typography.titleSmall,
        textAlign = TextAlign.Center,
    )
}

@Composable
private fun SetEntryRow(
    number: Int,
    set: SampleSet,
    onUpdate: (SampleSet) -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = DisciplineSpacing.small, vertical = DisciplineSpacing.extraSmall),
        horizontalArrangement = Arrangement.spacedBy(DisciplineSpacing.small),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val automatic = stringResource(R.string.sample_automatic_set_number)
        SetGridCell(modifier = Modifier.width(ActionTokens.minimumSize)) {
            Text(
                text = number.toString(),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
                modifier = Modifier.semantics { stateDescription = automatic },
            )
        }
        SetNumberField(
            value = set.weight,
            label = stringResource(R.string.sample_set_weight_accessible, number),
            keyboardType = KeyboardType.Decimal,
            onValueChange = { onUpdate(set.copy(weight = it)) },
            modifier = Modifier.weight(1f),
        )
        SetNumberField(
            value = set.reps,
            label = stringResource(R.string.sample_set_reps_accessible, number),
            keyboardType = KeyboardType.Number,
            onValueChange = { onUpdate(set.copy(reps = it)) },
            modifier = Modifier.weight(1f),
        )
    }
}

@Composable
private fun SetNumberField(
    value: String,
    label: String,
    keyboardType: KeyboardType,
    onValueChange: (String) -> Unit,
    modifier: Modifier,
) {
    val palette = MaterialTheme.colorScheme
    var focused by remember { mutableStateOf(false) }
    BasicTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = modifier
            .onFocusChanged { focused = it.isFocused }
            .semantics { contentDescription = label },
        textStyle = MaterialTheme.typography.titleMedium.copy(
            color = palette.onSurface,
            textAlign = TextAlign.Center,
            fontFeatureSettings = "tnum",
        ),
        keyboardOptions = KeyboardOptions(keyboardType = keyboardType),
        singleLine = true,
        cursorBrush = SolidColor(palette.primary),
        decorationBox = { input ->
            SetGridCell(modifier = Modifier.fillMaxWidth(), focused = focused) {
                if (value.isEmpty() && !focused) {
                    Text(
                        text = stringResource(R.string.sample_empty_set_value),
                        color = palette.onSurfaceVariant,
                        style = MaterialTheme.typography.titleMedium,
                        modifier = Modifier.clearAndSetSemantics {},
                    )
                }
                input()
            }
        },
    )
}

@Composable
private fun SetGridCell(
    modifier: Modifier,
    focused: Boolean = false,
    content: @Composable () -> Unit,
) {
    val palette = MaterialTheme.colorScheme
    val shape = MaterialTheme.shapes.small
    val focusOutline = if (focused) {
        Modifier.border(ActionTokens.outlineWidth, palette.primary, shape)
    } else {
        Modifier
    }
    Box(
        modifier = modifier
            .heightIn(min = ActionTokens.minimumSize)
            .background(palette.surfaceContainerLow, shape)
            .then(focusOutline)
            .padding(DisciplineSpacing.small),
        contentAlignment = Alignment.Center,
    ) {
        content()
    }
}
