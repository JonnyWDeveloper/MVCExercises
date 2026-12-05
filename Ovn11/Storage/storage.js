document.addEventListener("DOMContentLoaded", () => {
  const productSearch = document.querySelector("#product-search");
  const categoryFilter = document.querySelector("#category-filter");
  const productRows = [...document.querySelectorAll("#products-table tbody tr")];
  const productEmpty = document.querySelector("#products-empty");

  const filterProducts = () => {
    const query = productSearch.value.trim().toLowerCase();
    const category = categoryFilter.value;
    let visible = 0;

    for (const row of productRows) {
      const matchesQuery = row.textContent.toLowerCase().includes(query);
      const matchesCategory = !category || row.dataset.category === category;
      row.hidden = !matchesQuery || !matchesCategory;
      if (!row.hidden) visible += 1;
    }

    productEmpty.hidden = visible > 0;
  };

  if (productSearch && categoryFilter) {
    productSearch.addEventListener("input", filterProducts);
    categoryFilter.addEventListener("change", filterProducts);
    document.querySelector("#clear-filters").addEventListener("click", () => {
      productSearch.value = "";
      categoryFilter.value = "";
      filterProducts();
    });
  }

  const inventorySearch = document.querySelector("#inventory-search");
  if (inventorySearch) {
    const rows = [...document.querySelectorAll("#inventory-table tbody tr")];
    const empty = document.querySelector("#inventory-empty");
    inventorySearch.addEventListener("input", () => {
      const query = inventorySearch.value.trim().toLowerCase();
      let visible = 0;
      for (const row of rows) {
        row.hidden = !row.cells[0].textContent.toLowerCase().includes(query);
        if (!row.hidden) visible += 1;
      }
      empty.hidden = visible > 0;
    });
  }
});
