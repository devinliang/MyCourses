const quizForm = document.getElementById("quiz-form");
const resultsContainer = document.getElementById("results-container");
const results = document.getElementById("results");
const answerKeys = {
	inclusion: [
		{ value: "b", explanation: "外部樣式表可由多個 HTML 頁面連結共用。" },
		{ value: "a", explanation: "內部樣式表通常放在文件 head 中的 style 元素裡。" },
		{ value: "c", explanation: "CSS 註解以 /* 開始並以 */ 結束。" },
		{ value: "a", explanation: "在其他層疊條件都相同時，較後出現的宣告生效。" },
		{ value: "b", explanation: "!important 會改變層疊優先性，但重要宣告之間仍須依層疊規則比較。" },
		{ value: "a", explanation: "在來源與層疊層等條件相同時，class 選擇器的優先度高於單一元素選擇器。" },
		{ value: "a", explanation: "color 是可繼承屬性；子元素未另行指定顏色時，可能沿用父元素的值。" },
		{ value: "a", explanation: "在 p { color: red; } 中，color 是屬性，red 是該屬性的值。" },
		{ value: "c", explanation: "href 指定連結資源的位置；rel 說明該資源與目前文件的關係。" },
		{ value: "a", explanation: "CDN 透過分散節點傳送內容；連到外部主機本身不代表該主機是 CDN。" },
	],
	background: [
		{ value: "b", explanation: "background-color 設定元素的背景顏色。" },
		{ value: "b", explanation: "background-image 設定背景圖片，也可以設定漸層。" },
		{ value: "c", explanation: "background-repeat 控制背景圖片是否以及如何重複。" },
		{ value: "b", explanation: "background-position 調整背景圖片在背景區域中的位置。" },
		{ value: "d", explanation: "no-repeat 讓背景圖片只顯示一次，不在水平或垂直方向平鋪。" },
	],
	introduction: [
		{ value: "c", explanation: "HTML 是以標籤標示內容結構與語意的標記語言。" },
		{ value: "c", explanation: "HTML 用來描述標題、段落和清單等網頁內容結構。" },
		{ value: "b", explanation: "HTML 描述結構與語意，CSS 控制呈現樣式，JavaScript 負責互動行為。" },
		{ value: "c", explanation: "HTML 有助整理結構與資源標記，但網站效能也受圖片、CSS、JavaScript 與網路等因素影響。" },
		{ value: "b", explanation: "HTML 標籤描述網頁內容，讓瀏覽器能建立並呈現網頁。" },
		{ value: "c", explanation: "<!doctype html> 會讓瀏覽器以標準模式解析文件，不是用來選擇 HTML 版本。" },
		{ value: "b", explanation: "<html> 是文件的根元素，包含 head 與 body；doctype 位於根元素之前。" },
		{ value: "b", explanation: "<head> 放置文件資訊，例如頁面標題與其他中繼資料。" },
		{ value: "a", explanation: "<body> 包含網頁要呈現的主要內容。" },
		{ value: "b", explanation: "一般成對標籤應正確配對並維持巢狀順序；img、br 等 void elements 則沒有結束標籤。" },
	],
	webconcept: [
		{ value: "b", explanation: "WWW 是透過網際網路存取資訊的服務系統，並不等同於整個網際網路。" },
		{ value: "c", explanation: "網路連線負責在瀏覽器與網頁伺服器之間傳遞請求和回應。" },
		{ value: "a", explanation: "瀏覽器提出請求、接收伺服器回應，再解析文件與資源並呈現網頁。" },
		{ value: "d", explanation: "HTTPS 使用 TLS 保護連線，提供加密與完整性保護，並驗證伺服器身分。" },
		{ value: "b", explanation: "前端檢查可改善使用體驗，但用戶端程式與資料可能被修改，不能取代伺服器端驗證。" },
	],
	hyperlink: [
		{ value: "a", explanation: "<a> 搭配 href 可建立指向網址、檔案或頁面位置的超連結。" },
		{ value: "c", explanation: "沒有 href 的 <a> 不會形成一般的超連結。" },
		{ value: "b", explanation: "../ 表示從目前資料夾往上一層，再進入 images 資料夾。" },
		{ value: "d", explanation: "target=\"_blank\" 會開啟新的瀏覽上下文，通常是新分頁；實際呈現由瀏覽器決定。" },
		{ value: "a", explanation: "noopener 可避免新頁面透過 window.opener 操作原頁；noreferrer 也會隱藏來源頁網址資訊。" },
		{ value: "c", explanation: "網址片段 #faq 對應到同一份文件中 id=\"faq\" 的元素，而且 id 必須唯一。" },
		{ value: "b", explanation: "mailto: 會呼叫裝置上設定的郵件處理程式，不會直接替使用者寄出郵件。" },
		{ value: "d", explanation: "tel: 會交由支援的裝置或應用程式處理電話連結，不代表未經確認就自動撥號。" },
		{ value: "b", explanation: "若連結只有圖片，alt 文字應讓無法看到圖片的使用者也能理解連結目的。" },
		{ value: "c", explanation: "自訂 target 名稱會指向同名的瀏覽分頁，後續使用相同名稱通常會重用該分頁。" },
	],
	image: [
		{ value: "c", explanation: "以 / 開頭的路徑從網站根目錄開始；相對路徑則依目前文件位置解析。" },
		{ value: "b", explanation: "<img> 是 void element，沒有結束標籤。" },
		{ value: "d", explanation: "alt 應依圖片在內容中的用途提供替代文字，純裝飾圖片可使用空字串。" },
		{ value: "a", explanation: "<figure> 可包住可獨立理解的內容，<figcaption> 提供可見圖說，不能取代有資訊圖片的 alt。" },
		{ value: "c", explanation: "正確的 width、height 比例有助瀏覽器預留空間，降低圖片載入後的版面位移。" },
		{ value: "b", explanation: "JPEG 通常以有損壓縮適合照片；PNG 支援無損壓縮與透明度。" },
		{ value: "d", explanation: "SVG 以向量圖形描述影像，適合標誌和圖示，縮放時通常不會像點陣圖一樣像素化。" },
		{ value: "a", explanation: "<picture> 會依序選取符合條件且受支援的來源；沒有合適來源時使用 <img>。" },
		{ value: "c", explanation: "loading=\"lazy\" 適合非首頁、延後才會看到的圖片；重要首頁圖片通常不應延遲載入。" },
		{ value: "b", explanation: "Favicon 是代表網站的小圖示，通常在文件的 <head> 中以 link rel=\"icon\" 宣告。" },
	],
};

if (!(quizForm instanceof HTMLFormElement) || !(resultsContainer instanceof HTMLElement) || !(results instanceof HTMLElement)) {
	throw new Error("Quiz form or results elements are missing.");
}

const quizKey = quizForm.dataset.quizKey || "introduction";
const answerKey = answerKeys[quizKey];

if (!answerKey) {
	throw new Error(`Unknown quiz key: ${quizKey}.`);
}

const questions = Array.from(quizForm.querySelectorAll("fieldset"));

if (questions.length !== answerKey.length) {
	throw new Error("The number of quiz questions does not match the answer key.");
}

quizForm.addEventListener("submit", (event) => {
	event.preventDefault();

	let score = 0;

	questions.forEach((question, index) => {
		const selectedAnswer = question.querySelector('input[type="radio"]:checked');
		const correctAnswer = answerKey[index];
		const correctInput = question.querySelector(`input[value="${correctAnswer.value}"]`);

		if (!(correctInput instanceof HTMLInputElement)) {
			throw new Error(`Correct answer input is missing for question ${index + 1}.`);
		}

		const correctLabel = correctInput.closest("label");
		if (!correctLabel) {
			throw new Error(`Correct answer label is missing for question ${index + 1}.`);
		}

		question.classList.remove("is-correct", "is-incorrect");
		question.querySelectorAll("label").forEach((label) => {
			label.classList.remove("answer-correct", "answer-incorrect");
		});

		const previousFeedback = question.querySelector(".question-feedback");
		if (previousFeedback) {
			previousFeedback.remove();
		}

		correctLabel.classList.add("answer-correct");
		const isCorrect = selectedAnswer && selectedAnswer.value === correctAnswer.value;
		const feedback = document.createElement("p");
		feedback.className = "question-feedback";

		if (isCorrect) {
			score += 1;
			question.classList.add("is-correct");
			feedback.textContent = `答對！${correctAnswer.explanation}`;
		} else {
			question.classList.add("is-incorrect");
			if (selectedAnswer) {
				const selectedLabel = selectedAnswer.closest("label");
				if (selectedLabel) {
					selectedLabel.classList.add("answer-incorrect");
				}
			}
			feedback.textContent = `${selectedAnswer ? "答錯" : "尚未作答"}。正確答案：${correctLabel.textContent.trim()}。${correctAnswer.explanation}`;
		}

		question.append(feedback);
	});

	results.textContent = `答對 ${score} / ${answerKey.length} 題。`;
	resultsContainer.hidden = false;
});

quizForm.addEventListener("reset", () => {
	questions.forEach((question) => {
		question.classList.remove("is-correct", "is-incorrect");
		question.querySelectorAll("label").forEach((label) => {
			label.classList.remove("answer-correct", "answer-incorrect");
		});

		const feedback = question.querySelector(".question-feedback");
		if (feedback) {
			feedback.remove();
		}
	});

	results.textContent = "";
	resultsContainer.hidden = true;
});
