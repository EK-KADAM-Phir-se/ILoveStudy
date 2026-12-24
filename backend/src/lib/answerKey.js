// A semicolon denotes a multiple-select set. "A or C" accepts either single choice.
// Return undefined for older formats that store the answer in the option text.
function checkAnswerKey(question, response) {
  const key = question.correctOption?.trim() || "";
  if (key === "Dropped") return true;
  const answer = String(response ?? "").trim().toUpperCase();
  if (!answer) return undefined;
  if (question.optionA && question.optionB && question.optionC && question.optionD) {
    if (/^[A-D]( or [A-D])+$/.test(key)) return key.split(" or ").includes(answer);
    // Formula choices often share the same leading number.
    if (/^[A-D]$/.test(key) && /^[A-D]$/.test(answer)) return answer === key;
  } else if (!question.optionA && !question.optionB && !question.optionC && !question.optionD) {
    if (key === "Any non-negative integer") return /^\+?\d+(\.0+)?$/.test(answer);
    if (/^-?\d+( or -?\d+)+$/.test(key)) {
      return /^[+-]?\d+(\.0+)?$/.test(answer) && key.split(" or ").map(Number).includes(Number(answer));
    }
  }
  return undefined;
}

module.exports = checkAnswerKey;
