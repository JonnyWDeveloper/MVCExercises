# Storage

Storage is a product and inventory management application originally built with ASP.NET Core MVC, Entity Framework Core, and SQL Server. The MVC source remains in this directory; its static companion is built with plain HTML, CSS, and JavaScript for browser-only hosting.

## Live demo

[Open the Storage Inventory Demo](https://jonnywdeveloper.github.io/MVCExercises/Ovn11/Storage/)

The static demo includes product listing, name/category filtering, create, details, edit, delete, and inventory search with calculated inventory value (`price × count`). Product changes are stored in the browser's local storage, so they persist in that browser but are not shared across browsers or devices and do not update the MVC application's SQL database. The sample products are provided as starting data.

## Static demo files

- `index.html` — product list and product management dialogs.
- `inventory.html` — inventory list and name search.
- `storage.css` — responsive styling.
- `storage.js` — filtering, validation, browser-local storage, and product workflows.

To run the static demo locally, serve this directory with any static web server, for example:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Run the ASP.NET Core MVC app

Requirements: .NET 6 SDK and SQL Server. The default connection string in `appsettings.json` uses SQL Server LocalDB.

From this directory, restore the local Entity Framework tool, apply the database migrations, and run the app:

```sh
dotnet tool restore
dotnet ef database update
dotnet run
```

To use a different SQL Server instance, update `ConnectionStrings:StorageContext` in `appsettings.json` before applying the migrations and running the app.
