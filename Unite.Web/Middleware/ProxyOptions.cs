namespace Unite.Web.Middleware;

public class ProxyOptions
{
    public record Rule(Func<string, string, bool> Match, Func<string, string, string> Path,
        bool PreserveClientSession, bool RequireHttps, bool ForwardCookies);

    protected List<Rule> _rules = new List<Rule>();


    public void Map(Func<string, string, bool> source, Func<string, string, string> target,
        bool preserveClientSession = false, bool requireHttps = false, bool forwardCookies = true)
    {
        _rules.Add(new Rule(source, target, preserveClientSession, requireHttps, forwardCookies));
    }

    public Rule Match(string path, string query)
    {
        return _rules.FirstOrDefault(rule => rule.Match(path, query));
    }
}
