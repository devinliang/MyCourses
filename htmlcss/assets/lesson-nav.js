const lessonNavToggle = document.querySelector(".lesson-sidebar-toggle");
const lessonNav = document.querySelector("#lesson-nav");
const desktopLessonNav = window.matchMedia("(min-width: 1024px)");
const partToggles = [...lessonNav.querySelectorAll(".lesson-part-toggle")];
const collapsedParts = new Set(
	(new URLSearchParams(window.location.search).get("navCollapsed") || "")
		.split(",")
		.filter(Boolean),
);

function setPartExpanded(partToggle, expanded) {
	const partId = partToggle.dataset.part;
	const lessonsId = partToggle.getAttribute("aria-controls");
	const lessons = lessonsId ? document.getElementById(lessonsId) : null;

	if (!partId) {
		throw new Error("Lesson section toggle is missing its part id.");
	}
	if (!lessons) {
		throw new Error(`Lesson list not found for ${lessonsId || "section toggle"}.`);
	}

	partToggle.setAttribute("aria-expanded", String(expanded));
	lessons.hidden = !expanded;
}

for (const partToggle of partToggles) {
	setPartExpanded(partToggle, !collapsedParts.has(partToggle.dataset.part));
	partToggle.addEventListener("click", () => {
		const expanded = partToggle.getAttribute("aria-expanded") === "true";
		setPartExpanded(partToggle, !expanded);
	});
}

lessonNav.addEventListener("click", (event) => {
	if (!(event.target instanceof Element)) {
		return;
	}

	const link = event.target.closest("a[href]");
	if (!link) {
		return;
	}

	const destination = new URL(link.href);
	const collapsed = partToggles
		.filter((partToggle) => partToggle.getAttribute("aria-expanded") === "false")
		.map((partToggle) => partToggle.dataset.part);

	if (collapsed.length > 0) {
		destination.searchParams.set("navCollapsed", collapsed.join(","));
	} else {
		destination.searchParams.delete("navCollapsed");
	}

	link.href = destination.href;
});

function syncLessonNav() {
	if (desktopLessonNav.matches) {
		lessonNavToggle.hidden = true;
		lessonNavToggle.setAttribute("aria-expanded", "true");
		lessonNav.hidden = false;
		return;
	}

	lessonNavToggle.hidden = false;
	lessonNavToggle.setAttribute("aria-expanded", "false");
	lessonNav.hidden = true;
}

lessonNavToggle.addEventListener("click", () => {
	const expanded = lessonNavToggle.getAttribute("aria-expanded") === "true";
	lessonNavToggle.setAttribute("aria-expanded", String(!expanded));
	lessonNav.hidden = expanded;
});

desktopLessonNav.addEventListener("change", syncLessonNav);
syncLessonNav();
