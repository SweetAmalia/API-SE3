# Portfolio Web API (.NET 10 Minimal API)
A .NET Minimal API with Swagger/OpenAPI documentation for seamless local development and testing, secured with ASP.NET Core Identity cookie authentication, role-based authorization and verified with xUnit integration tests. 

Setup repo on any device by following the next steps:

1. Make sure you have the following programs needed to run this locally:
   - .NET SDK (Requires .10 version)
   - Visual Studio Code (This entire project is built using VSCode)
   - SQL Server (Needed to make sure all data is saved.)

2. The following extensions needed:
   - C#
   - C# Devkit
  
3. Cloning and restoring packages:
   - Open the terminal in your project folder and run the following code:
     ``` bash
     git clone https://github.com/SweetAmalia/API-SE3
     cd API-SE3
     dotnet restore
     ```
     This is to setup clone this project and sort out the packages. 

To make everything work probably and allow for testing, I use Swagger. 
You can add swagger through NuGet Package: Swashbuckle.AspNetCore

Make sure you have all the latest versions of the programs/extensions (You can check that by opening the WebApplication1.csproj file and it should list all with the correct version.).

I use the Minimal API within the projects which allows for a less complicated and more structural option in comparison with Controllers. 
The main reason for choosing Minimal API comes down to the application I am working on, I am simply using this to make my website portfolio better
which is a lightweighted project so with minimal API I will have faster start times and better performances overall. 

# Database & EF Migrations
The database is running locally using the SQL Server and it's initialised using EF Migrations, which translated the C# models into SQL tables, columns and relations. 

To summarize what EF Migrations does is:
- EF Core creates the data needed in your database
- EF Core looks at your existing models, compares them with previous versions, writes a script to see which data needs to be changed or updated. (dotnet ef migrations add)
- EF Core sends all changes to your SQL Server so the C# is alligned accordingly. (dotnet ef database update)

Creating the new migrations:
``` bash
dotnet ef migrations add <MigrationsName> --project WebApplication1
```

Applying the migrations to our local SQL Server:
``` bash
dotnet ef database update --project WebApplication1
```

# Architecture & Project Structure
Now I have given enough information about each element within the project, I also make sure that the project code structure stays clean. 
My Code structure is as following:
- `WebApplication1.sln`: Solution file grouping the API and test projects.
- `WebApplication1`: The central project where all the configurations, dependency injections and endpoints are defined.
- `Data`: Contains the Database context and configuration for the Entity Framwork core / SQL Server. 
- `Features`: Includes all the endpoints, services and DTOs (Data Transfer Objects) and Entities for the project.
- `WebApplication1.Tests`: Dedicated xUnit Integration testing project. 

# Authentication & Role Assignment ('Gast', 'Editor', 'Admin')
Once anyone registers they are automatically given the 'Gast' role, public registration never grants anything else. 
Upon registering and logging onto the webapplication, the user is issued an HTTP Authentication cookie which keeps their role information secured. 

Anonymous users (the general public) has access to viewing all projects/blogs without registering or being editor/admin. They are however restricted from creating, updating and deleting any information. Those rights are reserved for those with the 'Editor/Admin' perks. Unlike 'Gast' and 'Editor', the 'Admin' role does have authority to promote a 'Gast' to 'Editor' allowing them to make changes. 
*Important to remember is that once a 'Gast' is promoted, they must logout and log back in to have their permissions updated.*

# Running the API & Automated Tests
Once all the above is sorted out it's pretty straightforward work.
1. Run the API locally:
   ``` bash
   dotnet run
   ```
To view the endpoints and services , you can use swagger at your own localhost: example below
(http://localhost:5xxx/swagger) 

2. Running the xUnit Tests
The current amount of tests is 21 integration tests covering authentication, role-based authorization, input validation and full CRUD lifecycles.
``` bash
dotnet test
```

If you also want to make a fully visible overview of the tests with code coverage, you can aswell.
``` bash
dotnet test --collect:"XPlat Code Coverage"
cd TestResults
start coveragereport/index.html
```

---
Built as the backend foundation for my personal portfolio website, ready to be connected to a React frontend.



