namespace UserService.Auth;

public static class JwtClaimNames
{
    public const string Sub = "sub";
    public const string Name = "name";
    public const string Iat = "iat";
    public const string Exp = "exp";

    public static readonly string[] Required = [Sub, Name, Iat, Exp];
}
