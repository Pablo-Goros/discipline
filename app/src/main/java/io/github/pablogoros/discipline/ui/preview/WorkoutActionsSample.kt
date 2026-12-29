package io.github.pablogoros.discipline.ui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.Checkbox
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import io.github.pablogoros.discipline.R
import io.github.pablogoros.discipline.ui.components.ActionVariant
import io.github.pablogoros.discipline.ui.components.DisciplineAction
import io.github.pablogoros.discipline.ui.theme.DisciplineSpacing

@Composable
internal fun WorkoutActionsSample() {
    var hasLoggedSets by rememberSaveable { mutableStateOf(true) }
    var feedback by rememberSaveable { mutableIntStateOf(0) }

    Text(
        text = stringResource(R.string.workout_actions_preview),
        style = MaterialTheme.typography.headlineMedium,
        modifier = Modifier.semantics { heading() },
    )
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.large,
    ) {
        Column(
            modifier = Modifier.padding(DisciplineSpacing.medium),
            verticalArrangement = Arrangement.spacedBy(DisciplineSpacing.small),
        ) {
            Text(
                text = stringResource(R.string.sample_workout_name),
                style = MaterialTheme.typography.headlineSmall,
            )
            Text(
                text = stringResource(R.string.sample_exercise_name),
                style = MaterialTheme.typography.titleMedium,
            )
            Text(
                text = stringResource(
                    if (hasLoggedSets) R.string.sample_set_result else R.string.sample_no_sets,
                ),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            HorizontalDivider()
            DisciplineAction(
                label = stringResource(R.string.finish_workout),
                onClick = { feedback = R.string.sample_finish_feedback },
                variant = ActionVariant.Primary,
                enabled = hasLoggedSets,
                modifier = Modifier.fillMaxWidth(),
            )
            DisciplineAction(
                label = stringResource(R.string.add_set),
                onClick = { feedback = R.string.sample_add_set_feedback },
                variant = ActionVariant.Secondary,
                modifier = Modifier.fillMaxWidth(),
            )
            DisciplineAction(
                label = stringResource(R.string.discard_workout),
                onClick = { feedback = R.string.sample_discard_feedback },
                variant = ActionVariant.Destructive,
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .minimumInteractiveComponentSize()
            .toggleable(
                value = !hasLoggedSets,
                role = Role.Checkbox,
                onValueChange = { empty ->
                    hasLoggedSets = !empty
                    feedback = 0
                },
            ),
        horizontalArrangement = Arrangement.spacedBy(DisciplineSpacing.small),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Checkbox(checked = !hasLoggedSets, onCheckedChange = null)
        Text(stringResource(R.string.sample_preview_empty_workout))
    }
    if (feedback != 0) {
        Text(
            text = stringResource(feedback),
            modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
        )
    }
}
