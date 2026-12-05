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
    [Route("api/Usuarios")]
    public class UsuariosController : ControllerBase
    {
     private readonly EscuelaDbContext _db;
    public UsuariosController(EscuelaDbContext db)
        {
            _db = db;
        }
    [HttpGet]
        public async Task<ActionResult<List<Usuarios>>> GetUsuarios()
        {
            return await _db.Usuarios.ToListAsync();;
        }
    [HttpPost]
        public async Task<ActionResult<Usuarios>> CreateUsuario(Usuarios usuario)
        {
             if(!await _db.Usuarios.AnyAsync(c => c.Id == usuario.Id))
                return BadRequest ("El usuario ya existe");
            _db.Usuarios.Add(usuario);
            await _db.SaveChangesAsync();
            return CreatedAtAction(nameof(GetUsuarios), new { id = usuario.Id }, usuario);
        }
    [HttpPut]
        public async Task<IActionResult> ActualizarUsuario(int id, Usuarios usuario)
        {
            if (id != usuario.Id)
            {
                return BadRequest();
            }

            var usuarioExistente = await _db.Usuarios.FindAsync(usuario.Id);
            if (usuarioExistente == null)
            {
                return NotFound();
            }
            _db.Entry(usuarioExistente).State = EntityState.Modified;
            await _db.SaveChangesAsync();
            return NoContent();
        }
        
    [HttpDelete]
        public async Task<IActionResult> EliminarUsuario(int id)
        {
            var usuario = await _db.Usuarios.FindAsync(id);
            if (usuario == null)
            {
                return NotFound();
            }

            _db.Usuarios.Remove(usuario);
            await _db.SaveChangesAsync();
            return NoContent();
        }  


    }
}