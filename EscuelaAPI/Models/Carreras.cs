using System;
using System.Collections.Generic;

namespace EscuelaAPI.Models;

public partial class Carreras
{
    public byte Id { get; set; }

    public string Clave { get; set; } = null!;

    public string NombreCarrera { get; set; } = null!;

    public virtual ICollection<Alumnos> Alumnos { get; set; } = new List<Alumnos>();
}
