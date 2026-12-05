const storageKey = "storage-preview-products-v1";

document.addEventListener("DOMContentLoaded", () => {
  const productSearch = document.querySelector("#product-search");
  const categoryFilter = document.querySelector("#category-filter");
  const productBody = document.querySelector("#products-table tbody");
  const productEmpty = document.querySelector("#products-empty");
  const productStatus = document.querySelector("#product-status");
  const createButton = document.querySelector("#create-product");
  const createDialog = document.querySelector("#create-dialog");
  const createForm = document.querySelector("#create-form");
  const formError = document.querySelector("#form-error");
  let savedProducts = [];
  let productRows = productBody ? [...productBody.rows] : [];

  const showStatus = (message, success = false) => {
    if (!productStatus) return;
    productStatus.textContent = message;
    productStatus.classList.toggle("status-success", success);
    productStatus.hidden = false;
  };

  const dismissConfirmation = () => {
    if (productStatus && productStatus.classList.contains("status-success")) {
      productStatus.hidden = true;
      productStatus.classList.remove("status-success");
    }
  };
  for (const event of ["click", "input", "change"]) {
    document.addEventListener(event, dismissConfirmation, true);
  }

  const readSavedProducts = () => {
    let value;
    try {
      value = window.localStorage.getItem(storageKey);
    } catch {
      throw new Error("This browser blocked local storage. Product creation is unavailable.");
    }

    if (value === null) return [];

    let products;
    try {
      products = JSON.parse(value);
    } catch {
      throw new Error("Saved product data could not be read. Clear this site's saved data to continue.");
    }

    if (!Array.isArray(products) || products.some((product) =>
      !product || !Number.isInteger(product.id) ||
      typeof product.name !== "string" || typeof product.category !== "string" ||
      typeof product.shelf !== "string" || typeof product.description !== "string" ||
      !Number.isFinite(product.price) || !Number.isFinite(product.count) ||
      typeof product.orderdate !== "string"
    )) {
      throw new Error("Saved product data is invalid. Clear this site's saved data to continue.");
    }

    return products;
  };

  const saveProducts = (products) => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(products));
    } catch {
      throw new Error("The product could not be saved in this browser. Check available storage and try again.");
    }
  };

  const appendCell = (row, value) => {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.append(cell);
  };

  const appendProductRow = (product) => {
    const row = document.createElement("tr");
    row.dataset.category = product.category;
    appendCell(row, String(product.id));
    appendCell(row, product.name);
    appendCell(row, String(product.price));
    appendCell(row, product.orderdate);
    appendCell(row, product.category);
    appendCell(row, product.shelf);
    appendCell(row, String(product.count));
    appendCell(row, product.description);
    appendCell(row, "☆☆☆☆☆");
    const actions = document.createElement("td");
    const previewLabel = document.createElement("span");
    previewLabel.className = "muted";
    previewLabel.textContent = "Preview only";
    actions.append(previewLabel);
    row.append(actions);
    productBody.append(row);
    productRows.push(row);
  };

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

  if (productBody) {
    try {
      savedProducts = readSavedProducts();
      for (const product of savedProducts) appendProductRow(product);
    } catch (error) {
      showStatus(error.message);
      if (createButton) createButton.disabled = true;
    }
  }

  if (productSearch && categoryFilter) {
    productSearch.addEventListener("input", filterProducts);
    categoryFilter.addEventListener("change", filterProducts);
    document.querySelector("#clear-filters").addEventListener("click", () => {
      productSearch.value = "";
      categoryFilter.value = "";
      filterProducts();
    });
    filterProducts();
  }

  if (createButton && createDialog && createForm) {
    createButton.addEventListener("click", () => {
      formError.hidden = true;
      createDialog.showModal();
      createForm.elements.name.focus();
    });

    const closeDialog = () => createDialog.close();
    document.querySelector("#close-dialog").addEventListener("click", closeDialog);
    document.querySelector("#cancel-create").addEventListener("click", closeDialog);

    createForm.addEventListener("submit", (event) => {
      event.preventDefault();
      formError.hidden = true;

      const formData = new FormData(createForm);
      const highestId = productRows.reduce((highest, row) =>
        Math.max(highest, Number(row.cells[0].textContent) || 0), 0);
      const product = {
        id: highestId + 1,
        name: formData.get("name").trim(),
        price: Number(formData.get("price")),
        orderdate: formData.get("orderdate"),
        category: formData.get("category").trim(),
        shelf: formData.get("shelf").trim(),
        count: Number(formData.get("count")),
        description: formData.get("description").trim()
      };

      if (!product.name || !product.category || !product.shelf || !product.description ||
          !Number.isInteger(product.price) || product.price < 0 ||
          !Number.isInteger(product.count) || product.count < 0 || !product.orderdate) {
        formError.textContent = "Enter valid values for all fields.";
        formError.hidden = false;
        return;
      }

      const updatedProducts = [...savedProducts, product];
      try {
        saveProducts(updatedProducts);
      } catch (error) {
        formError.textContent = error.message;
        formError.hidden = false;
        return;
      }

      savedProducts = updatedProducts;
      appendProductRow(product);
      if (![...categoryFilter.options].some((option) => option.value === product.category)) {
        categoryFilter.add(new Option(product.category, product.category));
      }
      createForm.reset();
      createDialog.close();
      filterProducts();
      showStatus(`${product.name} was saved in this browser.`, true);
    });
  }

  const inventorySearch = document.querySelector("#inventory-search");
  const inventoryBody = document.querySelector("#inventory-table tbody");
  if (inventorySearch && inventoryBody) {
    const empty = document.querySelector("#inventory-empty");
    try {
      for (const product of readSavedProducts()) {
        const row = document.createElement("tr");
        appendCell(row, product.name);
        appendCell(row, String(product.price));
        appendCell(row, String(product.count));
        appendCell(row, String(product.price * product.count));
        inventoryBody.append(row);
      }
    } catch (error) {
      showStatus(error.message);
    }

    const filterInventory = () => {
      const query = inventorySearch.value.trim().toLowerCase();
      let visible = 0;
      for (const row of inventoryBody.rows) {
        row.hidden = !row.cells[0].textContent.toLowerCase().includes(query);
        if (!row.hidden) visible += 1;
      }
      empty.hidden = visible > 0;
    };
    inventorySearch.addEventListener("input", filterInventory);
    filterInventory();
  }
});
