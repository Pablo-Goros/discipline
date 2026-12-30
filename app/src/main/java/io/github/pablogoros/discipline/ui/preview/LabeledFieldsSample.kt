package io.github.pablogoros.discipline.ui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextField
import androidx.compose.material3.TextFieldDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardType
import io.github.pablogoros.discipline.R
import io.github.pablogoros.discipline.ui.components.ActionVariant
import io.github.pablogoros.discipline.ui.components.DisciplineAction
import io.github.pablogoros.discipline.ui.theme.DisciplineSpacing

@Composable
internal fun LabeledFieldsSample() {
    var useFilledFields by rememberSaveable { mutableStateOf(false) }
    var exerciseName by rememberSaveable { mutableStateOf("") }
    var reps by rememberSaveable { mutableStateOf("") }
    var load by rememberSaveable { mutableStateOf("") }
    var showValidation by rememberSaveable { mutableStateOf(false) }

    val badExercise = showValidation && exerciseName.isBlank()
    val badReps = showValidation && (reps.trim().toIntOrNull() ?: 0) < 1
    val loadValue = load.trim().replace(',', '.').toBigDecimalOrNull()
    val badLoad = showValidation && load.isNotBlank() &&
        (loadValue == null || loadValue.signum() < 0)

    SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
        SegmentedButton(
            selected = !useFilledFields,
            onClick = { useFilledFields = false },
            shape = SegmentedButtonDefaults.itemShape(index = 0, count = 2),
            label = { Text(stringResource(R.string.sample_fields_outlined)) },
        )
        SegmentedButton(
            selected = useFilledFields,
            onClick = { useFilledFields = true },
            shape = SegmentedButtonDefaults.itemShape(index = 1, count = 2),
            label = { Text(stringResource(R.string.sample_fields_filled)) },
        )
    }
    FieldExample(
        filled = useFilledFields,
        label = stringResource(R.string.exercise_name),
        value = exerciseName,
        onValueChange = { exerciseName = it },
        keyboardType = KeyboardType.Text,
        hint = stringResource(R.string.sample_exercise_name_hint),
        error = if (badExercise) stringResource(R.string.sample_exercise_name_error) else null,
    )
    FieldExample(
        filled = useFilledFields,
        label = stringResource(R.string.reps),
        value = reps,
        onValueChange = { reps = it },
        keyboardType = KeyboardType.Number,
        error = if (badReps) stringResource(R.string.sample_reps_error) else null,
    )
    FieldExample(
        filled = useFilledFields,
        label = stringResource(R.string.weight_kg),
        value = load,
        onValueChange = { load = it },
        keyboardType = KeyboardType.Decimal,
        error = if (badLoad) stringResource(R.string.sample_weight_error) else null,
    )
    DisciplineAction(
        label = stringResource(R.string.sample_check_fields),
        onClick = { showValidation = true },
        variant = ActionVariant.Primary,
        modifier = Modifier.fillMaxWidth(),
    )
    if (showValidation && !badExercise && !badReps && !badLoad) {
        Text(
            text = stringResource(R.string.sample_valid_fields),
            modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
        )
    }
}

@Composable
private fun FieldExample(
    filled: Boolean,
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    keyboardType: KeyboardType,
    error: String?,
    hint: String? = null,
) {
    val keyboardOptions = KeyboardOptions(keyboardType = keyboardType)
    val supportingText: @Composable () -> Unit = {
        Column {
            if (error != null) {
                Text(
                    text = error,
                    modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                )
            }
            if (hint != null) {
                Text(text = hint, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
    val messages = supportingText.takeIf { hint != null || error != null }

    if (filled) {
        val palette = MaterialTheme.colorScheme
        TextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.fillMaxWidth(),
            label = { Text(label) },
            supportingText = messages,
            isError = error != null,
            keyboardOptions = keyboardOptions,
            singleLine = true,
            colors = TextFieldDefaults.colors(
                focusedContainerColor = palette.surfaceContainer,
                unfocusedContainerColor = palette.surfaceContainer,
                errorContainerColor = palette.surfaceContainer,
            ),
        )
    } else {
        Column(verticalArrangement = Arrangement.spacedBy(DisciplineSpacing.small)) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelLarge,
                modifier = Modifier.clearAndSetSemantics {},
            )
            OutlinedTextField(
                value = value,
                onValueChange = onValueChange,
                modifier = Modifier
                    .fillMaxWidth()
                    .semantics { contentDescription = label },
                supportingText = messages,
                isError = error != null,
                keyboardOptions = keyboardOptions,
                singleLine = true,
            )
        }
    }
}
