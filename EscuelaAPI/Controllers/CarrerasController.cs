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
    [Route("api/Carreras")]
    public class CarrerasController : ControllerBase
    {
        private readonly EscuelaDbContext _db;

        public CarrerasController(EscuelaDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<ActionResult<List<Carreras>>> GetCarreras()
        {
            return await _db.Carreras.ToListAsync();
        }

    }
}