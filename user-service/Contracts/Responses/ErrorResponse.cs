using System.Text.Json.Serialization;

namespace UserService.Contracts.Responses;

public record ErrorResponse(
    string Error,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    IDictionary<string, string[]>? Fields = null);
