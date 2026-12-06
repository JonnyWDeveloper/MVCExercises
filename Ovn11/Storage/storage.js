const storageKey = "storage-preview-products-v2";
const legacyStorageKey = "storage-preview-products-v1";

document.addEventListener("DOMContentLoaded", () => {
  const productBody = document.querySelector("#products-table tbody");
  const productSearch = document.querySelector("#product-search");
  const categoryFilter = document.querySelector("#category-filter");
  const productStatus = document.querySelector("#product-status");
  const productDialog = document.querySelector("#product-dialog");
  const createForm = document.querySelector("#create-form");
  const formError = document.querySelector("#form-error");
  const detailsDialog = document.querySelector("#details-dialog");
  const deleteDialog = document.querySelector("#delete-dialog");
  let products = [];
  let editingId = null;
  let deletingId = null;

  const showStatus = (message, success = false) => {
    if (!productStatus) return;
    productStatus.textContent = message;
    productStatus.classList.toggle("status-success", success);
    productStatus.hidden = false;
  };

  const validateProducts = (value) => {
    if (!Array.isArray(value) || value.some((product) =>
      !product || !Number.isInteger(product.id) ||
      typeof product.name !== "string" || typeof product.category !== "string" ||
      typeof product.shelf !== "string" || typeof product.description !== "string" ||
      !Number.isFinite(product.price) || !Number.isInteger(product.count) ||
      typeof product.orderdate !== "string"
    )) {
      throw new Error("Saved product data is invalid. Clear this site's saved data to continue.");
    }
    return value;
  };

  const readStoredProducts = (key) => {
    let value;
    try {
      value = window.localStorage.getItem(key);
    } catch {
      throw new Error("This browser blocked local storage. Product changes are unavailable.");
    }
    if (value === null) return null;
    try {
      return validateProducts(JSON.parse(value));
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error("Saved product data could not be read. Clear this site's saved data to continue.");
      }
      throw error;
    }
  };

  const saveProducts = (nextProducts) => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextProducts));
    } catch {
      throw new Error("Changes could not be saved in this browser. Check available storage and try again.");
    }
  };

  const appendCell = (row, value) => {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.append(cell);
  };

  const getSeedProducts = () => {
    if (!productBody) return [];
    return [...productBody.rows].map((row) => ({
      id: Number(row.cells[0].textContent),
      name: row.cells[1].textContent,
      price: Number(row.cells[2].textContent),
      orderdate: row.cells[3].textContent,
      category: row.cells[4].textContent,
      shelf: row.cells[5].textContent,
      count: Number(row.cells[6].textContent),
      description: row.cells[7].textContent
    }));
  };

  const refreshCategories = () => {
    const selected = categoryFilter.value;
    categoryFilter.replaceChildren(new Option("All categories", ""));
    [...new Set(products.map((product) => product.category))]
      .sort((a, b) => a.localeCompare(b))
      .forEach((category) => categoryFilter.add(new Option(category, category)));
    categoryFilter.value = products.some((product) => product.category === selected) ? selected : "";
  };

  const filterProducts = () => {
    const query = productSearch.value.trim().toLocaleLowerCase();
    const category = categoryFilter.value;
    let visible = 0;
    for (const row of productBody.rows) {
      const product = products.find((item) => item.id === Number(row.dataset.productId));
      const matchesName = product.name.toLocaleLowerCase().startsWith(query);
      const matchesCategory = !category || product.category === category;
      row.hidden = !matchesName || !matchesCategory;
      if (!row.hidden) visible += 1;
    }
    document.querySelector("#products-empty").hidden = visible > 0;
  };

  const renderProducts = () => {
    productBody.replaceChildren();
    for (const product of [...products].sort((a, b) => a.name.localeCompare(b.name))) {
      const row = document.createElement("tr");
      row.dataset.productId = String(product.id);
      row.dataset.category = product.category;
      appendCell(row, String(product.id));
      appendCell(row, product.name);
      appendCell(row, String(product.price));
      appendCell(row, product.orderdate);
      appendCell(row, product.category);
      appendCell(row, product.shelf);
      appendCell(row, String(product.count));
      appendCell(row, product.description);
      appendCell(row, "");
      const actions = document.createElement("td");
      for (const [action, label] of [["edit", "Edit"], ["details", "Details"], ["delete", "Delete"]]) {
        if (actions.childNodes.length) actions.append(" | ");
        const link = document.createElement("button");
        link.type = "button";
        link.className = "text-button";
        link.dataset.action = action;
        link.textContent = label;
        actions.append(link);
      }
      row.append(actions);
      productBody.append(row);
    }
    refreshCategories();
    filterProducts();
  };

  const setFormValues = (product) => {
    for (const field of createForm.elements) {
      if (field.name && product) field.value = product[field.name] ?? "";
      else if (field.name) field.value = "";
    }
  };

  const openProductForm = (product = null) => {
    editingId = product?.id ?? null;
    document.querySelector("#product-dialog-title").textContent = product ? "Edit product" : "Create product";
    document.querySelector("#save-product").textContent = product ? "Save changes" : "Create product";
    formError.hidden = true;
    setFormValues(product);
    productDialog.showModal();
    createForm.elements.name.focus();
  };

  const detailsFields = [
    ["Name", "name"], ["Price", "price"], ["Order date", "orderdate"],
    ["Category", "category"], ["Shelf", "shelf"], ["Count", "count"],
    ["Description", "description"]
  ];

  if (productBody) {
    try {
      const seeds = getSeedProducts();
      const currentProducts = readStoredProducts(storageKey);
      const legacyProducts = currentProducts === null ? readStoredProducts(legacyStorageKey) : null;
      products = currentProducts ?? [...seeds, ...(legacyProducts ?? [])];
      renderProducts();
    } catch (error) {
      showStatus(error.message);
      document.querySelector("#create-product").disabled = true;
      return;
    }

    productSearch.addEventListener("input", filterProducts);
    categoryFilter.addEventListener("change", filterProducts);
    document.querySelector("#clear-filters").addEventListener("click", () => {
      productSearch.value = "";
      categoryFilter.value = "";
      filterProducts();
    });

    document.querySelector("#create-product").addEventListener("click", () => openProductForm());
    productBody.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const row = button.closest("tr");
      const product = products.find((item) => item.id === Number(row.dataset.productId));
      if (button.dataset.action === "edit") openProductForm(product);
      if (button.dataset.action === "details") {
        const details = document.querySelector("#product-details");
        details.replaceChildren();
        for (const [label, field] of detailsFields) {
          const term = document.createElement("dt");
          term.textContent = label;
          const value = document.createElement("dd");
          value.textContent = String(product[field]);
          details.append(term, value);
        }
        detailsDialog.showModal();
      }
      if (button.dataset.action === "delete") {
        deletingId = product.id;
        document.querySelector("#delete-prompt").textContent = `Delete "${product.name}"? This cannot be undone.`;
        deleteDialog.showModal();
      }
    });

    createForm.addEventListener("submit", (event) => {
      event.preventDefault();
      formError.hidden = true;
      const formData = new FormData(createForm);
      const product = {
        id: editingId ?? products.reduce((highest, item) => Math.max(highest, item.id), 0) + 1,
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

      const updatedProducts = editingId === null
        ? [...products, product]
        : products.map((item) => item.id === editingId ? product : item);
      try {
        saveProducts(updatedProducts);
      } catch (error) {
        formError.textContent = error.message;
        formError.hidden = false;
        return;
      }
      products = updatedProducts;
      productDialog.close();
      renderProducts();
      showStatus(`${product.name} was ${editingId === null ? "created" : "updated"} in this browser.`, true);
      editingId = null;
    });

    document.querySelector("#confirm-delete").addEventListener("click", () => {
      const product = products.find((item) => item.id === deletingId);
      const updatedProducts = products.filter((item) => item.id !== deletingId);
      try {
        saveProducts(updatedProducts);
      } catch (error) {
        deleteDialog.close();
        showStatus(error.message);
        return;
      }
      products = updatedProducts;
      deleteDialog.close();
      renderProducts();
      showStatus(`${product.name} was deleted from this browser.`, true);
      deletingId = null;
    });

    document.querySelector("#close-dialog").addEventListener("click", () => productDialog.close());
    document.querySelector("#cancel-create").addEventListener("click", () => productDialog.close());
    document.querySelector("#close-details").addEventListener("click", () => detailsDialog.close());
    document.querySelector("#details-back").addEventListener("click", () => detailsDialog.close());
    document.querySelector("#close-delete").addEventListener("click", () => deleteDialog.close());
    document.querySelector("#cancel-delete").addEventListener("click", () => deleteDialog.close());
  }

  const inventorySearch = document.querySelector("#inventory-search");
  const inventoryBody = document.querySelector("#inventory-table tbody");
  if (inventorySearch && inventoryBody) {
    try {
      const seeds = [...inventoryBody.rows].map((row) => ({
        name: row.cells[0].textContent,
        price: Number(row.cells[1].textContent),
        count: Number(row.cells[2].textContent)
      }));
      const currentProducts = readStoredProducts(storageKey);
      const legacyProducts = currentProducts === null ? readStoredProducts(legacyStorageKey) : null;
      const inventory = currentProducts ?? [...seeds, ...(legacyProducts ?? [])];
      inventoryBody.replaceChildren();
      for (const product of inventory.sort((a, b) => a.name.localeCompare(b.name))) {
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
      const query = inventorySearch.value.trim().toLocaleLowerCase();
      let visible = 0;
      for (const row of inventoryBody.rows) {
        row.hidden = !row.cells[0].textContent.toLocaleLowerCase().startsWith(query);
        if (!row.hidden) visible += 1;
      }
      document.querySelector("#inventory-empty").hidden = visible > 0;
    };
    inventorySearch.addEventListener("input", filterInventory);
    filterInventory();
  }
});
