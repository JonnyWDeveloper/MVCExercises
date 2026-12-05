# Storage

Storage is an ASP.NET Core MVC product and inventory management app. It lets you maintain a catalogue of products and review stock quantities and inventory value. Product records include a name, price, order date, category, shelf location, count, and description.

## Features

- Create, view, edit, and delete product records.
- Filter products by name and category.
- Search inventory by product name.
- View each product's stock count and calculated inventory value (`price × count`).
- Store application data in SQL Server through Entity Framework Core.

## Live demo

[Open the Storage preview](https://jonnywdeveloper.github.io/MVCExercises/Ovn11/Storage/).

The live demo is a static HTML preview hosted on GitHub Pages; it is not connected to the ASP.NET Core app or its SQL database. Its sample rows are for display, and products created in the preview are saved only in your browser.

## Run locally

Requirements: .NET 6 SDK and SQL Server (the default connection string in `appsettings.json` uses SQL Server LocalDB).

From this directory, restore the local Entity Framework tool, create/update the database from the migrations, and run the app:

```sh
dotnet tool restore
dotnet ef database update
dotnet run
```

To use a different SQL Server instance, update the `ConnectionStrings:StorageContext` value in `appsettings.json` before running the migration and app.