const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const manifestPath = path.join(projectRoot, "lessons.json");

function fail(message) {
	throw new Error(message);
}

function escapeHtml(value) {
	return value.replace(/[&<>"']/g, (character) => {
		const entities = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			'"': "&quot;",
			"'": "&#39;",
		};

		return entities[character];
	});
}

function replaceGeneratedSection(html, section, generated, filePath) {
	const startMarker = `<!-- GENERATED:${section}:START -->`;
	const endMarker = `<!-- GENERATED:${section}:END -->`;
	const startIndex = html.indexOf(startMarker);
	const endIndex = html.indexOf(endMarker);

	if (
		startIndex === -1 ||
		endIndex === -1 ||
		html.indexOf(startMarker, startIndex + startMarker.length) !== -1 ||
		html.indexOf(endMarker, endIndex + endMarker.length) !== -1 ||
		endIndex < startIndex
	) {
		fail(`${path.relative(projectRoot, filePath)} must contain exactly one ordered ${section} marker pair.`);
	}

	const newline = html.includes("\r\n") ? "\r\n" : "\n";
	const lineStart = html.lastIndexOf("\n", startIndex - 1) + 1;
	const indentation = html.slice(lineStart, startIndex);
	const indentedGenerated = generated
		.split(/\r?\n/)
		.map((line) => (line ? `${indentation}${line}` : line))
		.join(newline);

	return (
		html.slice(0, startIndex + startMarker.length) +
		newline +
		indentedGenerated +
		newline +
		indentation +
		endMarker +
		html.slice(endIndex + endMarker.length)
	);
}

function renderSidebar(lessons, currentFile) {
	return lessons
		.map((lesson) => {
			const current = lesson.file === currentFile ? ' aria-current="page"' : "";
			return `<li><a href="${escapeHtml(lesson.file)}"${current}><span class="lesson-sidebar-number" aria-hidden="true">${escapeHtml(lesson.number)}</span>${escapeHtml(lesson.title)}</a></li>`;
		})
		.join("\n");
}

function renderDirectory(lessons) {
	return lessons
		.map(
			(lesson) => `<li>
	<a class="directory-card" href="${escapeHtml(lesson.file)}">
		<span class="directory-number" aria-hidden="true">${escapeHtml(lesson.number)}</span>
		<div>
			<h3>${escapeHtml(lesson.title)}</h3>
			<p>${escapeHtml(lesson.description)}</p>
		</div>
	</a>
</li>`,
		)
		.join("\n");
}

function readLessons() {
	let manifest;

	try {
		manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
	} catch (error) {
		fail(`Could not read lessons.json: ${error.message}`);
	}

	if (!manifest || !Array.isArray(manifest.lessons) || manifest.lessons.length === 0) {
		fail("lessons.json must contain a non-empty lessons array.");
	}

	const numbers = new Set();
	const files = new Set();

	for (const [index, lesson] of manifest.lessons.entries()) {
		const entry = `lessons[${index}]`;

		if (!lesson || typeof lesson !== "object") {
			fail(`${entry} must be an object.`);
		}

		for (const key of ["number", "title", "file", "description"]) {
			if (typeof lesson[key] !== "string" || lesson[key].trim() === "") {
				fail(`${entry}.${key} must be a non-empty string.`);
			}
		}

		if (!/^\d{2}$/.test(lesson.number)) {
			fail(`${entry}.number must contain exactly two digits.`);
		}

		if (
			lesson.file === "index.html" ||
			path.basename(lesson.file) !== lesson.file ||
			!lesson.file.endsWith(".html")
		) {
			fail(`${entry}.file must be an HTML filename in the project root.`);
		}

		if (numbers.has(lesson.number)) {
			fail(`Duplicate lesson number: ${lesson.number}`);
		}
		if (files.has(lesson.file)) {
			fail(`Duplicate lesson file: ${lesson.file}`);
		}

		numbers.add(lesson.number);
		files.add(lesson.file);

		if (!fs.existsSync(path.join(projectRoot, lesson.file))) {
			fail(`Lesson page does not exist: ${lesson.file}`);
		}
	}

	return manifest.lessons;
}

function main() {
	const lessons = readLessons();
	const updates = [];
	const indexPath = path.join(projectRoot, "index.html");

	if (!fs.existsSync(indexPath)) {
		fail("index.html does not exist in the project root.");
	}

	let indexHtml = fs.readFileSync(indexPath, "utf8");
	indexHtml = replaceGeneratedSection(indexHtml, "DIRECTORY", renderDirectory(lessons), indexPath);
	updates.push([indexPath, indexHtml]);

	for (const lesson of lessons) {
		const pagePath = path.join(projectRoot, lesson.file);
		let pageHtml = fs.readFileSync(pagePath, "utf8");
		pageHtml = replaceGeneratedSection(
			pageHtml,
			"LESSON_LINKS",
			renderSidebar(lessons, lesson.file),
			pagePath,
		);
		updates.push([pagePath, pageHtml]);
	}

	let updatedCount = 0;
	for (const [filePath, html] of updates) {
		if (fs.readFileSync(filePath, "utf8") !== html) {
			fs.writeFileSync(filePath, html, "utf8");
			updatedCount += 1;
		}
	}

	console.log(`Generated directory and navigation for ${lessons.length} lessons (${updatedCount} files updated).`);
}

try {
	main();
} catch (error) {
	console.error(`Lesson generation failed: ${error.message}`);
	process.exitCode = 1;
}
