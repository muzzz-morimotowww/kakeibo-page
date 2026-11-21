(() => {
  const storageKey = "entries";
  const form = document.querySelector("form");
  const tableBody = document.querySelector("tbody");
  const totalOutput = document.querySelector('output[name="total"]');
  const dateInput = document.querySelector("#entry-date");
  const itemInput = document.querySelector("#entry-item");
  const typeInput = document.querySelector("#entry-type");
  const amountInput = document.querySelector("#entry-amount");
  const currencyFormatter = new Intl.NumberFormat("ja-JP");
  let entries = [];

  // 保存データが配列であり、各項目が正しい形式であることを確認する。
  const isValidEntry = (entry) =>
    entry !== null &&
    typeof entry === "object" &&
    typeof entry.date === "string" &&
    typeof entry.item === "string" &&
    (entry.type === "expense" || entry.type === "income") &&
    Number.isSafeInteger(entry.amount) &&
    entry.amount > 0;

  // localStorageから収支データを読み込む。
  const loadEntries = () => {
    const savedEntries = localStorage.getItem(storageKey);

    if (savedEntries === null) {
      return [];
    }

    const parsedEntries = JSON.parse(savedEntries);
    if (!Array.isArray(parsedEntries) || !parsedEntries.every(isValidEntry)) {
      throw new Error("保存された収支データの形式が正しくありません。");
    }

    return parsedEntries;
  };

  // 収支データをlocalStorageへ保存する。
  const saveEntries = () => {
    localStorage.setItem(storageKey, JSON.stringify(entries));
  };

  // 収支一覧をテーブルへ描画する。
  const renderTable = () => {
    tableBody.replaceChildren();

    entries.forEach((entry) => {
      const row = document.createElement("tr");
      const values = [
        entry.date,
        entry.item,
        entry.type === "expense" ? "支出" : "収入",
        `${currencyFormatter.format(entry.amount)}円`,
      ];

      values.forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      });

      tableBody.append(row);
    });
  };

  // 収入から支出を引いた差額を表示する。
  const updateTotal = () => {
    const total = entries.reduce(
      (sum, entry) =>
        sum + (entry.type === "income" ? entry.amount : -entry.amount),
      0,
    );
    totalOutput.textContent = `${currencyFormatter.format(total)}円`;
  };

  // フォームの入力内容を収支データとして追加する。
  const addEntry = (event) => {
    event.preventDefault();

    const entry = {
      date: dateInput.value,
      item: itemInput.value.trim(),
      type: typeInput.value,
      amount: Number(amountInput.value),
    };

    if (!isValidEntry(entry)) {
      alert("日付、品目、収支区分、正しい金額を入力してください。");
      return;
    }

    entries.push(entry);

    try {
      saveEntries();
    } catch (error) {
      entries.pop();
      console.error("収支データを保存できませんでした。", error);
      alert("収支データを保存できませんでした。ブラウザーの設定を確認してください。");
      return;
    }

    renderTable();
    updateTotal();
    form.reset();
  };

  try {
    entries = loadEntries();
    renderTable();
    updateTotal();
    form.addEventListener("submit", addEntry);
  } catch (error) {
    console.error("家計簿データを読み込めませんでした。", error);
    alert("家計簿データを読み込めませんでした。保存データやブラウザーの設定を確認してください。");
  }
})();
