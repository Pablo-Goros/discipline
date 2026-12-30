package io.github.pablogoros.discipline.ui.preview

import androidx.annotation.StringRes
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import io.github.pablogoros.discipline.R
import io.github.pablogoros.discipline.ui.theme.DisciplineSpacing
import io.github.pablogoros.discipline.ui.theme.DisciplineTheme

private const val CatalogRoute = "components"

private data class GalleryEntry(
    val route: String,
    @StringRes val title: Int,
    @StringRes val description: Int,
    val sample: @Composable () -> Unit,
)

private val WorkoutActions = GalleryEntry(
    route = "$CatalogRoute/actions",
    title = R.string.workout_actions_preview,
    description = R.string.workout_actions_description,
    sample = { WorkoutActionsSample() },
)

private val LabeledFields = GalleryEntry(
    route = "$CatalogRoute/fields",
    title = R.string.labeled_fields_preview,
    description = R.string.labeled_fields_description,
    sample = { LabeledFieldsSample() },
)

private val SetEntry = GalleryEntry(
    route = "$CatalogRoute/set-entry",
    title = R.string.set_entry_preview,
    description = R.string.set_entry_description,
    sample = { SetEntrySample() },
)

private val GalleryEntries = listOf(WorkoutActions, LabeledFields, SetEntry)

@Composable
internal fun ComponentGallery() {
    val navController = rememberNavController()
    NavHost(navController = navController, startDestination = CatalogRoute) {
        composable(CatalogRoute) {
            ComponentCatalog(onOpen = { route ->
                navController.navigate(route) { launchSingleTop = true }
            })
        }
        for (entry in GalleryEntries) {
            composable(entry.route) {
                ComponentDetail(
                    entry = entry,
                    onBack = { navController.popBackStack() },
                )
            }
        }
    }
}

@Composable
private fun ComponentCatalog(onOpen: (String) -> Unit) {
    GalleryScreen {
        Image(
            painter = painterResource(R.drawable.discipline_logo),
            contentDescription = null,
            modifier = Modifier.size(64.dp),
        )
        Text(
            text = stringResource(R.string.component_gallery),
            style = MaterialTheme.typography.displayLarge,
            modifier = Modifier.semantics { heading() },
        )
        for (entry in GalleryEntries) {
            Surface(
                onClick = { onOpen(entry.route) },
                modifier = Modifier.fillMaxWidth(),
                shape = MaterialTheme.shapes.medium,
            ) {
                Column(
                    modifier = Modifier.padding(DisciplineSpacing.medium),
                    verticalArrangement = Arrangement.spacedBy(DisciplineSpacing.small),
                ) {
                    Text(
                        text = stringResource(entry.title),
                        style = MaterialTheme.typography.titleMedium,
                    )
                    Text(
                        text = stringResource(entry.description),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

@Composable
private fun ComponentDetail(entry: GalleryEntry, onBack: () -> Unit) {
    GalleryScreen {
        TextButton(onClick = onBack) {
            Text(stringResource(R.string.back_to_component_gallery))
        }
        Text(
            text = stringResource(entry.title),
            style = MaterialTheme.typography.headlineLarge,
            modifier = Modifier.semantics { heading() },
        )
        entry.sample()
    }
}

@Composable
private fun GalleryScreen(content: @Composable ColumnScope.() -> Unit) {
    Surface(
        modifier = Modifier.fillMaxSize(),
        color = MaterialTheme.colorScheme.background,
    ) {
        Column(
            modifier = Modifier
                .safeDrawingPadding()
                .verticalScroll(rememberScrollState())
                .padding(DisciplineSpacing.large),
            verticalArrangement = Arrangement.spacedBy(DisciplineSpacing.medium),
            content = content,
        )
    }
}

@Preview
@Composable
private fun ComponentCatalogPreview() {
    DisciplineTheme {
        ComponentCatalog(onOpen = {})
    }
}

@Preview
@Composable
private fun WorkoutActionsPreview() {
    DisciplineTheme {
        ComponentDetail(entry = WorkoutActions, onBack = {})
    }
}

@Preview
@Composable
private fun LabeledFieldsPreview() {
    DisciplineTheme {
        ComponentDetail(entry = LabeledFields, onBack = {})
    }
}

@Preview
@Composable
private fun SetEntryPreview() {
    DisciplineTheme {
        ComponentDetail(entry = SetEntry, onBack = {})
    }
}
