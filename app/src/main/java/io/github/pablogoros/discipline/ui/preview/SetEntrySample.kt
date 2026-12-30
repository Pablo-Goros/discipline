package io.github.pablogoros.discipline.ui.preview

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Checkbox
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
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
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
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
    val logged: Boolean = false,
    val showError: Boolean = false,
) {
    val validationError: Int?
        get() {
            if ((reps.trim().toIntOrNull() ?: 0) < 1) return R.string.sample_reps_error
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
    var showCellOutlines by remember { mutableStateOf(false) }
    val sets = remember {
        mutableStateListOf(
            SampleSet(weight = "60", reps = "8", logged = true),
            SampleSet(weight = "62.5", reps = "6", logged = true),
            SampleSet(),
        )
    }

    SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
        SegmentedButton(
            selected = !showCellOutlines,
            onClick = { showCellOutlines = false },
            shape = SegmentedButtonDefaults.itemShape(index = 0, count = 2),
            label = { Text(stringResource(R.string.sample_sets_inline)) },
        )
        SegmentedButton(
            selected = showCellOutlines,
            onClick = { showCellOutlines = true },
            shape = SegmentedButtonDefaults.itemShape(index = 1, count = 2),
            label = { Text(stringResource(R.string.sample_sets_outlined)) },
        )
    }
    Surface(shape = MaterialTheme.shapes.medium, modifier = Modifier.fillMaxWidth()) {
        Column {
            SetColumnHeaders()
            sets.forEachIndexed { index, set ->
                HorizontalDivider()
                SetEntryRow(
                    number = index + 1,
                    set = set,
                    outlined = showCellOutlines,
                    onUpdate = { sets[index] = it },
                )
                val error = set.validationError
                if (set.showError && error != null) {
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
            .background(MaterialTheme.colorScheme.surfaceContainer)
            .padding(horizontal = DisciplineSpacing.small, vertical = DisciplineSpacing.small),
        horizontalArrangement = Arrangement.spacedBy(DisciplineSpacing.small),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        SetColumnHeading(stringResource(R.string.set_number_header), Modifier.width(ActionTokens.minimumSize))
        SetColumnHeading(stringResource(R.string.kg_header), Modifier.weight(1f))
        SetColumnHeading(stringResource(R.string.reps), Modifier.weight(1f))
        Spacer(Modifier.width(ActionTokens.minimumSize))
    }
}

@Composable
private fun SetColumnHeading(label: String, modifier: Modifier) {
    Text(
        text = label,
        modifier = modifier,
        style = MaterialTheme.typography.labelLarge,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        textAlign = TextAlign.Center,
    )
}

@Composable
private fun SetEntryRow(
    number: Int,
    set: SampleSet,
    outlined: Boolean,
    onUpdate: (SampleSet) -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(DisciplineSpacing.small),
        horizontalArrangement = Arrangement.spacedBy(DisciplineSpacing.small),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = number.toString(),
            modifier = Modifier.width(ActionTokens.minimumSize),
            style = MaterialTheme.typography.titleMedium,
            textAlign = TextAlign.Center,
        )
        SetNumberField(
            value = set.weight,
            label = stringResource(R.string.sample_set_weight_accessible, number),
            keyboardType = KeyboardType.Decimal,
            outlined = outlined,
            onValueChange = { onUpdate(set.copy(weight = it, logged = false)) },
            modifier = Modifier.weight(1f),
        )
        SetNumberField(
            value = set.reps,
            label = stringResource(R.string.sample_set_reps_accessible, number),
            keyboardType = KeyboardType.Number,
            outlined = outlined,
            onValueChange = { onUpdate(set.copy(reps = it, logged = false)) },
            modifier = Modifier.weight(1f),
        )
        val logSetLabel = stringResource(R.string.sample_log_set_accessible, number)
        Checkbox(
            checked = set.logged,
            onCheckedChange = { checked ->
                val valid = set.validationError == null
                onUpdate(set.copy(logged = checked && valid, showError = checked && !valid))
            },
            modifier = Modifier.semantics { contentDescription = logSetLabel },
        )
    }
}

@Composable
private fun SetNumberField(
    value: String,
    label: String,
    keyboardType: KeyboardType,
    outlined: Boolean,
    onValueChange: (String) -> Unit,
    modifier: Modifier,
) {
    val palette = MaterialTheme.colorScheme
    val shape = MaterialTheme.shapes.small
    var focused by remember { mutableStateOf(false) }
    val cell = when {
        focused -> Modifier.border(ActionTokens.outlineWidth, palette.primary, shape)
        outlined -> Modifier.border(ActionTokens.outlineWidth, palette.outline, shape)
        else -> Modifier.background(palette.surfaceContainerLow, shape)
    }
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
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = ActionTokens.minimumSize)
                    .then(cell)
                    .padding(DisciplineSpacing.small),
                contentAlignment = Alignment.Center,
            ) {
                input()
            }
        },
    )
}
