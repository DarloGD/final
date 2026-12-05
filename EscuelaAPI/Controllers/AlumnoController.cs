using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using EscuelaAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EscuelaAPI.Controllers
{
    [ApiController]
    [Route("api/Alumnos")]
    public class AlumnoController : ControllerBase
    {
        private readonly EscuelaDbContext db;

        public AlumnoController(EscuelaDbContext db)
        {
            this.db =db;
        }

        [HttpGet]
        public async Task<ActionResult<List<Alumnos>>> GETAlumnos()
        {
            return await db.Alumnos.ToListAsync();
        }

        [HttpGet("AlumnosConCarrera")]
        public async Task<ActionResult<List<Alumnos>>> GETAlumnosConCarrera()
        {
            return await db.Alumnos.AsNoTracking().Include(x => x.IdCarreraNavigation).ToListAsync();
        }

        [HttpGet("AlumnoPorNC")]
        public async Task<ActionResult<Alumnos>> GetAlumnoPorNC(string nc)
        {
            var alumno = db.Alumnos.AsNoTracking().Include(c => c.IdCarrera).FirstOrDefault(a => a.NoControl == nc);
            if(alumno is null)
                return NotFound();
            return alumno;
        }

        [HttpPost]
        public async Task<ActionResult<Alumnos>> Crear (Alumnos alumno)
        {
            if(!await db.Carreras.AnyAsync(c => c.Id == alumno.IdCarrera))
                return BadRequest ("La carrerar no existe");
            if(await db.Alumnos.AnyAsync(a => a.NoControl == alumno.NoControl ))
                return Conflict("Ya existe un alumno con el numero de control indicado");
            
            await db.Alumnos.AddAsync(alumno);
            await db.SaveChangesAsync();
            //return Ok();
            return CreatedAtAction("GetAlumnoPorNC", new{nc = alumno.NoControl}, alumno);

        }

        [HttpPut]
        public async Task<IActionResult> Actualizar(string nc, Alumnos alumno)
        {
            if(nc != alumno.NoControl)
                return BadRequest("La informacion no coincide");
            if(!await db.Alumnos.AnyAsync(a => a.NoControl == nc))
                return NotFound();
            if(!await db.Carreras.AnyAsync(c => c.Id == alumno.IdCarrera))
                return BadRequest("La carrera no coincide");
            if(await db.Alumnos.AnyAsync(a => a.NoControl == alumno.NoControl && a.NoControl != nc))
                return Conflict("La informacion sobre el numero de control no coincide");
            db.Entry(alumno).State = EntityState.Modified;
            await db.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete]
        public async Task<IActionResult> Eliminar(string nc)
        {
            var alumno = await db.Alumnos.FindAsync(nc);
            if(alumno is null)
                return NotFound();

            db.Alumnos.Remove(alumno);
            await db.SaveChangesAsync();
            return NoContent();
        }
    }
}