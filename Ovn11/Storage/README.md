# Storage

Storage is an ASP.NET Core MVC product and inventory management app. It uses Entity Framework Core and SQL Server to store product records, including name, price, order date, category, shelf location, count, and description.

## Features

- Create, view, edit, and delete products in the MVC app.
- Filter products by name and category.
- Search inventory by product name.
- View stock counts and calculated inventory value (`price × count`).

## Live preview

[Open the Storage preview](https://jonnywdeveloper.github.io/MVCExercises/Ovn11/Storage/).

The GitHub Pages preview is a separate, static HTML version of the product and inventory screens. It includes sample rows and lets you create preview products; those products are saved in that browser's local storage and appear on both preview pages. This preview does not connect to the MVC app or its SQL database, and browser-local products are not shared across browsers or devices.

## Run the MVC app locally

Requirements: .NET 6 SDK and SQL Server. The default connection string in `appsettings.json` uses SQL Server LocalDB.

From this directory, restore the local Entity Framework tool, apply the database migrations, and run the app:

```sh
dotnet tool restore
dotnet ef database update
dotnet run
```

To use a different SQL Server instance, update `ConnectionStrings:StorageContext` in `appsettings.json` before applying the migrations and running the app.
