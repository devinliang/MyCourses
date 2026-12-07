const lessonNavToggle = document.querySelector(".lesson-sidebar-toggle");
const lessonNav = document.querySelector("#lesson-nav");
const desktopLessonNav = window.matchMedia("(min-width: 1024px)");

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
