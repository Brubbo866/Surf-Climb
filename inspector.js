const WANTED = ["x-cache", "x-cache-hits", "age", "x-served-by", "cache-control", "x-timer", "date"];

async function loadHeaders() {
  const tbody = document.getElementById("hdrs");
  try {
    const res = await fetch(location.href, { method: "HEAD", cache: "no-store" });
    tbody.innerHTML = "";
    WANTED.forEach(name => {
      const val = res.headers.get(name) ?? "—";
      const tr = document.createElement("tr");
      const cls = name === "x-cache" ? (val.includes("HIT") ? "hit" : val.includes("MISS") ? "miss" : "") : "";
      tr.innerHTML = `<td>${name}</td><td class="${cls}">${val}</td>`;
      tbody.appendChild(tr);
    });
  } catch (e) {
    tbody.innerHTML = `<tr><td>Errore: ${e.message}</td></tr>`;
  }
}

document.getElementById("refresh").addEventListener("click", loadHeaders);
loadHeaders();
