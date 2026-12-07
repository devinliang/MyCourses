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

function renderSidebar(parts, currentFile) {
	return parts
		.map((part, partIndex) => {
			const sectionClass = partIndex === 0 ? "" : ' class="mt-4 border-t border-slate-200 pt-3"';
			const headingColor = part.id === "css" ? "text-blue-800" : "text-slate-500";
			const lessons = part.lessons
				.map((lesson) => {
					const current = lesson.file === currentFile ? ' aria-current="page"' : "";
					return `<li><a href="${escapeHtml(lesson.file)}"${current}><span class="lesson-sidebar-number" aria-hidden="true">${escapeHtml(lesson.number)}</span>${escapeHtml(lesson.title)}</a></li>`;
				})
				.map((link) => `\t\t${link}`);

			return `<section${sectionClass} aria-labelledby="lesson-part-${escapeHtml(part.id)}-title">
	<h3 id="lesson-part-${escapeHtml(part.id)}-title" class="mb-2 mt-1 px-2 text-sm font-bold tracking-wide ${headingColor}">
		<button class="lesson-part-toggle" type="button" data-part="${escapeHtml(part.id)}" aria-expanded="true" aria-controls="lesson-part-${escapeHtml(part.id)}-lessons">
			${escapeHtml(part.title)}
			<svg class="lesson-part-toggle-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d="m6 9 6 6 6-6"></path>
			</svg>
		</button>
	</h3>
	<ol id="lesson-part-${escapeHtml(part.id)}-lessons">
${lessons.join("\n")}
	</ol>
</section>`;
		})
		.join("\n");
}

function renderDirectory(parts) {
	return parts
			.map((part) => {
				const lessons = part.lessons
					.map(
						(lesson) => `\t\t<li>
\t\t\t<a class="directory-card" href="${escapeHtml(lesson.file)}">
\t\t\t\t<span class="directory-number" aria-hidden="true">${escapeHtml(lesson.number)}</span>
\t\t\t\t<div>
\t\t\t\t\t<h3>${escapeHtml(lesson.title)}</h3>
\t\t\t\t\t<p>${escapeHtml(lesson.description)}</p>
\t\t\t\t</div>
\t\t\t</a>
\t\t</li>`,
					)
					.join("\n");

				return `<section aria-labelledby="directory-${escapeHtml(part.id)}-title">
	<h2 id="directory-${escapeHtml(part.id)}-title">${escapeHtml(part.title)}</h2>
	<ol class="directory-grid">
${lessons}
	</ol>
</section>`;
			})
		.join("\n");
}

function readLessons() {
	let manifest;

	try {
		manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
	} catch (error) {
		fail(`Could not read lessons.json: ${error.message}`);
	}

	if (!manifest || !Array.isArray(manifest.parts) || manifest.parts.length === 0) {
		fail("lessons.json must contain a non-empty parts array.");
	}

	const partIds = new Set();
	const files = new Set();

	for (const [partIndex, part] of manifest.parts.entries()) {
		const partEntry = `parts[${partIndex}]`;

		if (!part || typeof part !== "object") {
			fail(`${partEntry} must be an object.`);
		}
		if (typeof part.id !== "string" || !/^[a-z][a-z0-9-]*$/.test(part.id)) {
			fail(`${partEntry}.id must be a lowercase identifier.`);
		}
		if (typeof part.title !== "string" || part.title.trim() === "") {
			fail(`${partEntry}.title must be a non-empty string.`);
		}
		if (!Array.isArray(part.lessons) || part.lessons.length === 0) {
			fail(`${partEntry}.lessons must be a non-empty array.`);
		}

		if (partIds.has(part.id)) {
			fail(`Duplicate part id: ${part.id}`);
		}
		partIds.add(part.id);

		const numbers = new Set();
		for (const [lessonIndex, lesson] of part.lessons.entries()) {
			const entry = `${partEntry}.lessons[${lessonIndex}]`;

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
				fail(`Duplicate lesson number in ${part.id}: ${lesson.number}`);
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
	}

	for (const requiredPart of ["html", "css"]) {
		if (!partIds.has(requiredPart)) {
			fail(`lessons.json must include the ${requiredPart} part.`);
		}
	}

	return manifest.parts;
}

function main() {
	const parts = readLessons();
	const lessonCount = parts.reduce((total, part) => total + part.lessons.length, 0);
	const updates = [];
	const indexPath = path.join(projectRoot, "index.html");

	if (!fs.existsSync(indexPath)) {
		fail("index.html does not exist in the project root.");
	}

	let indexHtml = fs.readFileSync(indexPath, "utf8");
	indexHtml = replaceGeneratedSection(
		indexHtml,
		"LESSON_COUNT",
		`共 ${lessonCount} 個教材單元`,
		indexPath,
	);
	indexHtml = replaceGeneratedSection(indexHtml, "DIRECTORY", renderDirectory(parts), indexPath);
	updates.push([indexPath, indexHtml]);

	for (const part of parts) {
		for (const lesson of part.lessons) {
			const pagePath = path.join(projectRoot, lesson.file);
			let pageHtml = fs.readFileSync(pagePath, "utf8");
			pageHtml = replaceGeneratedSection(
				pageHtml,
				"LESSON_LINKS",
				renderSidebar(parts, lesson.file),
				pagePath,
			);
			updates.push([pagePath, pageHtml]);
		}
	}

	let updatedCount = 0;
	for (const [filePath, html] of updates) {
		if (fs.readFileSync(filePath, "utf8") !== html) {
			fs.writeFileSync(filePath, html, "utf8");
			updatedCount += 1;
		}
	}

	console.log(
		`Generated directory and navigation for ${lessonCount} lessons across ${parts.length} parts (${updatedCount} files updated).`,
	);
}

try {
	main();
} catch (error) {
	console.error(`Lesson generation failed: ${error.message}`);
	process.exitCode = 1;
}
