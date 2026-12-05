using System;
using System.Collections.Generic;

namespace EscuelaAPI.Models;

public partial class Alumnos
{
    public string NoControl { get; set; } = null!;

    public string Nombre { get; set; } = null!;

    public string Apellidos { get; set; } = null!;

    public string? Correro { get; set; }

    public byte Semestre { get; set; }

    public byte IdCarrera { get; set; }

    public string? Direccion { get; set; }

    public virtual Carreras IdCarreraNavigation { get; set; } = null!;
}
