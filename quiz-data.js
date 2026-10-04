/* Fixed order; positive answers always represent completed preparation. */
const CAREER_CHECK_DATA = {
  categories: {
    selfAnalysis: {
      label: "自己分析", title: "まずは、自己分析から", action: "自分史を作ってみよう",
      description: "過去の経験を振り返り、「どんな時に頑張れたか」「何を大切にしてきたか」を整理すると、自分の軸が見つけやすくなります。",
      tip: "印象に残っている経験を3つ、書き出すところから始めてみましょう。"
    },
    companyResearch: {
      label: "企業分析", title: "企業分析を深めてみよう", action: "気になる3社を比べてみよう",
      description: "事業内容・強み・働き方・社員の声などを比較し、「なぜその会社なのか」を自分の言葉で整理してみましょう。",
      tip: "まずは気になる3社の採用ページを開いてみましょう。"
    },
    selectionPrep: {
      label: "選考対策", title: "選考対策に取り組んでみよう", action: "一度、模擬面接をしてみよう",
      description: "頭の中で考えるだけではなく、実際に声に出すことで、伝わりにくい部分が見つかります。先輩や友人に聞いてもらうところから始めてみましょう。",
      tip: "自己紹介を1分、声に出して話すところから始めてみましょう。"
    }
  },
  // Explicit ranking decides ties, independently of question/object order.
  priorityOrder: ["selfAnalysis", "companyResearch", "selectionPrep"],
  options: [{ label: "はい", value: 1 }, { label: "いいえ", value: 0 }],
  questions: [
    { id: "self-01", category: "selfAnalysis", question: "これまでの経験を振り返って、自分史を作ったことがありますか？" },
    { id: "self-02", category: "selfAnalysis", question: "自分の強みを、具体的な経験とセットで説明できますか？" },
    { id: "self-03", category: "selfAnalysis", question: "働く上で大切にしたい価値観を、自分の言葉で説明できますか？" },
    { id: "self-04", category: "selfAnalysis", question: "学生時代に頑張ったことを、「なぜ頑張れたか」まで説明できますか？" },
    { id: "company-01", category: "companyResearch", question: "気になる業界について、複数の企業を比較したことがありますか？" },
    { id: "company-02", category: "companyResearch", question: "気になる企業の採用ページやIR情報を読んだことがありますか？" },
    { id: "company-03", category: "companyResearch", question: "志望企業について、「なぜ他社ではなくその企業なのか」を説明できますか？" },
    { id: "selection-01", category: "selectionPrep", question: "ES（エントリーシート）を、誰かに添削してもらったことがありますか？" },
    { id: "selection-02", category: "selectionPrep", question: "実際に声に出して、面接練習をしたことがありますか？" },
    { id: "selection-03", category: "selectionPrep", question: "面接でよく聞かれる質問に、自分の言葉で答える準備ができていますか？" }
  ]
};
if (typeof module !== "undefined" && module.exports) module.exports = CAREER_CHECK_DATA;
