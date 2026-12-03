namespace Unite.Web.Middleware;

public class ProxyMiddleware
{
    private readonly HttpClient _httpClient;
    private readonly HttpClient _passthroughClient;
    private readonly RequestDelegate _next;
    private readonly ProxyOptions _options;

    public ProxyMiddleware(RequestDelegate next, ProxyOptions options)
    {
        _httpClient = new HttpClient(new HttpClientHandler { UseProxy = false });
        _passthroughClient = new HttpClient(new HttpClientHandler
        {
            UseProxy = false,
            UseCookies = false,
            AllowAutoRedirect = false
        });
        _next = next;
        _options = options;
    }

    public async Task Invoke(HttpContext httpContext)
    {
        var path = httpContext.Request.Path.ToString();
        var query = httpContext.Request.QueryString.ToString();
        var rule = _options.Match(path, query);

        if (rule != null)
        {
            if (rule.RequireHttps && !httpContext.Request.IsHttps)
            {
                httpContext.Response.StatusCode = StatusCodes.Status400BadRequest;
                return;
            }

            var targetUrl = rule.Path(path, query);
            var request = new HttpRequestMessage(new HttpMethod(httpContext.Request.Method), targetUrl);

            // Buffer the request body to allow re-reading
            if (httpContext.Request.Body.CanRead)
            {
                httpContext.Request.EnableBuffering(); // Enable request body buffering

                // Create a memory stream to store the request body
                var memoryStream = new MemoryStream();
                await httpContext.Request.Body.CopyToAsync(memoryStream);
                memoryStream.Seek(0, SeekOrigin.Begin); // Reset the stream position

                // Assign the memory stream as the content of the proxied request
                request.Content = new StreamContent(memoryStream);

                // Reset the HttpContext.Request.Body position for further middleware
                memoryStream.Seek(0, SeekOrigin.Begin);
                httpContext.Request.Body = memoryStream;
            }

            foreach (var header in httpContext.Request.Headers)
            {
                if (!rule.ForwardCookies && header.Key.Equals("Cookie", StringComparison.OrdinalIgnoreCase))
                    continue;

                var values = header.Value.ToArray();
                if (!request.Headers.TryAddWithoutValidation(header.Key, values))
                    request.Content?.Headers.TryAddWithoutValidation(header.Key, values);
            }

            if (rule.RequireHttps)
            {
                request.Headers.Remove("X-Forwarded-Proto");
                request.Headers.TryAddWithoutValidation("X-Forwarded-Proto", "https");
            }

            // Send the proxied request
            var client = rule.PreserveClientSession || !rule.ForwardCookies ? _passthroughClient : _httpClient;
            using var response = await client.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, httpContext.RequestAborted);

            httpContext.Response.StatusCode = (int)response.StatusCode;

            foreach (var header in response.Headers)
            {
                httpContext.Response.Headers[header.Key] = header.Value.ToArray();
            }

            if (response.Content != null)
            {
                foreach (var header in response.Content.Headers)
                {
                    httpContext.Response.Headers[header.Key] = header.Value.ToArray();
                }

                httpContext.Response.Headers.Remove("transfer-encoding");

                await response.Content.CopyToAsync(httpContext.Response.Body, httpContext.RequestAborted);
            }

            return;
        }

        await _next(httpContext);
    }
}



public static class ProxyMiddlewareExtensions
{
    public static IApplicationBuilder UseProxy(this IApplicationBuilder builder, Action<ProxyOptions> configuration = null)
    {
        var options = new ProxyOptions();
        configuration?.Invoke(options);

        return builder.UseMiddleware<ProxyMiddleware>(options);
    }
}
