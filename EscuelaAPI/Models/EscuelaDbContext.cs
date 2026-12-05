using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace EscuelaAPI.Models;

public partial class EscuelaDbContext : DbContext
{
    public EscuelaDbContext()
    {
    }

    public EscuelaDbContext(DbContextOptions<EscuelaDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Alumnos> Alumnos { get; set; }

    public virtual DbSet<Carreras> Carreras { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        => optionsBuilder.UseSqlServer("name=SqlServerConnection");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Alumnos>(entity =>
        {
            entity.HasKey(e => e.NoControl).HasName("PK__Alumnos__640039B6C64A35A5");

            entity.Property(e => e.NoControl)
                .HasMaxLength(10)
                .IsUnicode(false);
            entity.Property(e => e.Apellidos)
                .HasMaxLength(200)
                .IsUnicode(false);
            entity.Property(e => e.Correro)
                .HasMaxLength(1500)
                .IsUnicode(false);
            entity.Property(e => e.Nombre)
                .HasMaxLength(100)
                .IsUnicode(false);

            entity.HasOne(d => d.IdCarreraNavigation).WithMany(p => p.Alumnos)
                .HasForeignKey(d => d.IdCarrera)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Alumnos_Carreras");
        });

        modelBuilder.Entity<Carreras>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Carreras__3214EC071B4A5553");

            entity.HasIndex(e => e.Clave, "UQ__Carreras__E8181E11098F2A83").IsUnique();

            entity.Property(e => e.Id).ValueGeneratedOnAdd();
            entity.Property(e => e.Clave)
                .HasMaxLength(15)
                .IsUnicode(false);
            entity.Property(e => e.NombreCarrera)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("Nombre_Carrera");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
