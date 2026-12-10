using System.Text.RegularExpressions;
using Microsoft.Extensions.FileProviders;
using Unite.Web.Configuration;
using Unite.Web.Configuration.Extensions;
using Unite.Web.Middleware;
// using Yarp.ReverseProxy.Configuration;

var builder = WebApplication.CreateBuilder(args);

builder.Logging.ClearProviders();

builder.Logging.AddConsole();

builder.Services.AddMemoryCache();

builder.Services.AddAuthentication(options => options.AddJwtAuthenticationOptions())
                .AddJwtBearer(options => options.AddJwtBearerOptions());

// builder.Services.AddReverseProxy().LoadFromMemory(
//     routes:
//     [
//         new RouteConfig
//         {
//             RouteId = "identity", ClusterId = "identity",
//             Match = new() { Path = "/api/identity/{**catch-all}" },
//             Transforms = [ new Dictionary<string, string> { ["PathRemovePrefix"] = "/api/identity" }]
//         },
//         new RouteConfig
//         {
//             RouteId = "composer", ClusterId = "composer",
//             Match = new() { Path = "/api/composer/{**catch-all}" },
//             Transforms = [ new Dictionary<string, string> { ["PathRemovePrefix"] = "/api/composer" }]
//         },
//         new RouteConfig
//         {
//             RouteId = "analysis", ClusterId = "analysis",
//             Match = new() { Path = "/api/analysis/{**catch-all}" },
//             Transforms = [ new Dictionary<string, string> { ["PathRemovePrefix"] = "/api/analysis" }]
//         },
//         new RouteConfig
//         {
//             RouteId = "feed-donors", ClusterId = "feed-donors",
//             Match = new() { Path = "/api/feed-donors/{**catch-all}" },
//             Transforms = [ new Dictionary<string, string> { ["PathRemovePrefix"] = "/api/feed-donors" }]
//         },
//         new RouteConfig
//         {
//             RouteId = "feed-images", ClusterId = "feed-images",
//             Match = new() { Path = "/api/feed-images/{**catch-all}" },
//             Transforms = [ new Dictionary<string, string> { ["PathRemovePrefix"] = "/api/feed-images" }]
//         },
//         new RouteConfig
//         {
//             RouteId = "feed-specimens", ClusterId = "feed-specimens",
//             Match = new() { Path = "/api/feed-specimens/{**catch-all}" },
//             Transforms = [ new Dictionary<string, string> { ["PathRemovePrefix"] = "/api/feed-specimens" }]
//         },
//         new RouteConfig
//         {
//             RouteId = "feed-omics", ClusterId = "feed-omics",
//             Match = new() { Path = "/api/feed-omics/{**catch-all}" },
//             Transforms = [ new Dictionary<string, string> { ["PathRemovePrefix"] = "/api/feed-omics" }]
//         }
//     ],
//     clusters:
//     [
//         new ClusterConfig
//         {
//             ClusterId = "identity",
//             Destinations = new Dictionary<string, DestinationConfig> { ["d1"] = new DestinationConfig{ Address = $"{EnvironmentConfig.IdentityHost}/api/" } }
//         },
//         new ClusterConfig
//         {
//             ClusterId = "composer",
//             Destinations = new Dictionary<string, DestinationConfig> { ["d1"] = new DestinationConfig{ Address = $"{EnvironmentConfig.ComposerHost}/api/" } }
//         },
//         new ClusterConfig
//         {
//             ClusterId = "analysis",
//             Destinations = new Dictionary<string, DestinationConfig> { ["d1"] = new DestinationConfig{ Address = $"{EnvironmentConfig.AnalysisHost}/api/" } }
//         },
//         new ClusterConfig
//         {
//             ClusterId = "feed-donors",
//             Destinations = new Dictionary<string, DestinationConfig> { ["d1"] = new DestinationConfig{ Address = $"{EnvironmentConfig.FeedDonorsHost}/api/" } }
//         },
//         new ClusterConfig
//         {
//             ClusterId = "feed-images",
//             Destinations = new Dictionary<string, DestinationConfig> { ["d1"] = new DestinationConfig{ Address = $"{EnvironmentConfig.FeedImagesHost}/api/" } }
//         },
//         new ClusterConfig
//         {
//             ClusterId = "feed-specimens",
//             Destinations = new Dictionary<string, DestinationConfig> { ["d1"] = new DestinationConfig{ Address = $"{EnvironmentConfig.FeedSpecimensHost}/api/" } }
//         },
//         new ClusterConfig
//         {
//             ClusterId = "feed-omics",
//             Destinations = new Dictionary<string, DestinationConfig> { ["d1"] = new DestinationConfig{ Address = $"{EnvironmentConfig.FeedOmicsHost}/api/" } }
//         }
//     ]
// );

var app = builder.Build();

var identitySourceUrl = "/api/identity";
var composerSourceUrl = "/api/composer";
var analysisSourceUrl = "/api/analysis";
var feedDonorsSourceUrl = "/api/feed-donors";
var feedImagesSourceUrl = "/api/feed-images";
var feedSpecimensSourceUrl = "/api/feed-specimens";
var feedOmicsSourceUrl = "/api/feed-omics";
var viewerCxgSourceUrl = @"^\/viewer\/cxg(\d+)";

var identityTargetUrl = $"{EnvironmentConfig.IdentityHost}/api";
var composerTargetUrl = $"{EnvironmentConfig.ComposerHost}/api";
var analysisTargetUrl = $"{EnvironmentConfig.AnalysisHost}/api";
var feedDonorsTargetUrl = $"{EnvironmentConfig.FeedDonorsHost}/api";
var feedImagesTargetUrl = $"{EnvironmentConfig.FeedImagesHost}/api";
var feedSpecimensTargetUrl = $"{EnvironmentConfig.FeedSpecimensHost}/api";
var feedOmicsTargetUrl = $"{EnvironmentConfig.FeedOmicsHost}/api";
var viewerCxgTargetUrl = $"{EnvironmentConfig.ViewerCxgHost}";

var oauthPath = new PathString("/api/identity/oauth");
var issuerMetadataPath = new PathString("/.well-known/oauth-authorization-server");
var mcpPath = new PathString("/mcp");
var resourceMetadataPath = new PathString("/.well-known/oauth-protected-resource");

bool IsIdentityOAuth(PathString path) => path.StartsWithSegments(oauthPath) || path == issuerMetadataPath;

bool IsMcp(PathString path) => path == mcpPath || path.StartsWithSegments(resourceMetadataPath);

app.UseProxy(options =>
{
    options.Map(
        (path, query) => IsIdentityOAuth(path),
        (path, query) => $"{EnvironmentConfig.IdentityHost}{path}{query}",
        preserveClientSession: true,
        requireHttps: true
    );
    options.Map(
        (path, query) => IsMcp(path),
        (path, query) => $"{EnvironmentConfig.ComposerHost}{path}{query}",
        preserveClientSession: true,
        requireHttps: true,
        forwardCookies: false
    );
    options.Map(
        (path, query) => path.StartsWith(identitySourceUrl),
        (path, query) => $"{path.Replace(identitySourceUrl, identityTargetUrl)}{query}",
        preserveClientSession: true
    );
    options.Map(
        (path, query) => path.StartsWith(composerSourceUrl),
        (path, query) => $"{path.Replace(composerSourceUrl, composerTargetUrl)}{query}"
    );
    options.Map(
        (path, query) => path.StartsWith(analysisSourceUrl),
        (path, query) => $"{path.Replace(analysisSourceUrl, analysisTargetUrl)}{query}"
    );
    options.Map(
        (path, query) => path.StartsWith(feedDonorsSourceUrl),
        (path, query) => $"{path.Replace(feedDonorsSourceUrl, feedDonorsTargetUrl)}{query}"
    );
    options.Map(
        (path, query) => path.StartsWith(feedImagesSourceUrl),
        (path, query) => $"{path.Replace(feedImagesSourceUrl, feedImagesTargetUrl)}{query}"
    );
    options.Map(
        (path, query) => path.StartsWith(feedSpecimensSourceUrl),
        (path, query) => $"{path.Replace(feedSpecimensSourceUrl, feedSpecimensTargetUrl)}{query}"
    );
    options.Map(
        (path, query) => path.StartsWith(feedOmicsSourceUrl),
        (path, query) => $"{path.Replace(feedOmicsSourceUrl, feedOmicsTargetUrl)}{query}"
    );
    options.Map(
        (path, query) => Regex.Match(path, viewerCxgSourceUrl).Success,
        (path, query) =>
        {
            var match = Regex.Match(path, viewerCxgSourceUrl);
            var number = match.Groups[1].Value;
            var host = viewerCxgTargetUrl.Replace("{n}", $"{number:00}");
            return $"{host}{path}{query}";
        }
    );
});


app.UseHsts();

app.UseHttpsRedirection();

app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments("/oauth/consent"))
    {
        context.Response.Headers.ContentSecurityPolicy = "frame-ancestors 'none'; base-uri 'self'";
        context.Response.Headers["Referrer-Policy"] = "no-referrer";
        context.Response.Headers.CacheControl = "no-store";
    }

    await next(context);
});

app.MapGet("/api/config", (HttpContext context) =>
{
    context.Response.Headers.CacheControl = "no-store";

    return Results.Json(new
    {
        LegalNoticeUrl = EnvironmentConfig.LegalNoticeUrl,
        PrivacyPolicyUrl = EnvironmentConfig.PrivacyPolicyUrl
    });
});

// app.MapReverseProxy();

// The client is built separately (Vite) into Client/dist. Serve its files and
// return index.html for every other path, so client-side routes work as deep links.
var clientPath = Path.Combine(app.Environment.ContentRootPath, "Client", "dist");
IFileProvider clientFiles = Directory.Exists(clientPath) ? new PhysicalFileProvider(clientPath) : new NullFileProvider();

// Static files must run before routing: the "{*path}" fallback matches every path,
// and the static file middleware skips requests that already have an endpoint.
app.UseStaticFiles(new StaticFileOptions { FileProvider = clientFiles });

app.UseRouting();

app.MapFallbackToFile("{*path}", "index.html", new StaticFileOptions
{
    FileProvider = clientFiles,
    // index.html references hashed bundles; revalidate it so a deployment is picked up.
    OnPrepareResponse = context => context.Context.Response.Headers.CacheControl = "no-cache"
});

app.Run();
