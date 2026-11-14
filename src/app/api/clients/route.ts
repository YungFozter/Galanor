import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";
import { Client } from "@/types/models";

const MOCK_CLIENTS: Client[] = [
  {
    id: "cli-4",
    tenantId: "tenant-galanor",
    name: "Ignacio Pérez",
    phone: "+591 7456 7890",
    email: "iperez@empresa.bo",
    points: 620,
    tier: "Oro",
    totalVisits: 18,
    totalSpent: 3240,
    lastVisit: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    notes: "Atención siempre con Matías. Prefiere fade milimétrico y toallas calientes.",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80",
    preferredBarberId: "barb-1",
    preferredBarberName: "Matías Gallegos",
    hairType: "Rebelde / Densidad alta",
    beveragePreference: "Whisky Bourbon",
    bladePreference: "Navaja de Barbero Artesanal",
    preferredStyle: "Taper Fade Milimétrico & Ritual Spa",
    loyaltyStamps: 9,
    isVip: true,
    status: "frequent",
  },
  {
    id: "cli-1",
    tenantId: "tenant-galanor",
    name: "Rodrigo Morales",
    phone: "+591 7123 4567",
    email: "rodrigo.m@gmail.com",
    points: 450,
    tier: "Oro",
    totalVisits: 14,
    totalSpent: 2520,
    lastVisit: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    notes: "Prefiere fade bajo y toallas tibias",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    preferredBarberId: "barb-1",
    preferredBarberName: "Matías Gallegos",
    hairType: "Grueso / Ondulado con remolino occipital",
    beveragePreference: "Whisky Single Malt",
    bladePreference: "Navaja Tradicional Japonesa",
    preferredStyle: "Mid Skin Fade & Barba Esculpida",
    loyaltyStamps: 8,
    isVip: true,
    status: "frequent",
  },
  {
    id: "cli-2",
    tenantId: "tenant-galanor",
    name: "Carlos Fuentes",
    phone: "+591 7234 5678",
    email: "cfuentes@outlook.com",
    points: 280,
    tier: "Plata",
    totalVisits: 8,
    totalSpent: 1440,
    lastVisit: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    notes: "Cliente frecuente viernes por la tarde",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    preferredBarberId: "barb-2",
    preferredBarberName: "Lucas Valenzuela",
    hairType: "Lacio / Fino, peinado lateral",
    beveragePreference: "Café Espresso Doble",
    bladePreference: "Cuchilla Descartable Filo Suave",
    preferredStyle: "Pompadour Clásico Acabado Mate",
    loyaltyStamps: 5,
    isVip: false,
    status: "frequent",
  },
  {
    id: "cli-6",
    tenantId: "tenant-galanor",
    name: "Franco D'Agostino",
    phone: "+591 7678 9012",
    email: "franco.dag@studio.bo",
    points: 180,
    tier: "Plata",
    totalVisits: 6,
    totalSpent: 850,
    lastVisit: new Date(Date.now() - 1000 * 60 * 60 * 24 * 48).toISOString(),
    notes: "Alérgico al mentol en lociones después de afeitar",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
    preferredBarberId: "barb-5",
    preferredBarberName: "Nicolás Peralta",
    hairType: "Ondulado denso",
    beveragePreference: "Café Cortado",
    bladePreference: "Navaja Tradicional",
    preferredStyle: "Texturizado Urbano",
    loyaltyStamps: 4,
    isVip: false,
    status: "inactive",
  },
  {
    id: "cli-3",
    tenantId: "tenant-galanor",
    name: "Diego San Martín",
    phone: "+591 7345 6789",
    email: "diego.sanm@gmail.com",
    points: 120,
    tier: "Bronce",
    totalVisits: 3,
    totalSpent: 420,
    lastVisit: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
    notes: "Pide café americano al llegar",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80",
    preferredBarberId: "barb-3",
    preferredBarberName: "Sebastián Reyes",
    hairType: "Normal con densidad media",
    beveragePreference: "Café Americano sin azúcar",
    bladePreference: "Navaja con toalla caliente",
    preferredStyle: "Corte Ejecutivo a Tijera",
    loyaltyStamps: 2,
    isVip: false,
    status: "active",
  },
  {
    id: "cli-5",
    tenantId: "tenant-galanor",
    name: "Sebastián Lagos",
    phone: "+591 7567 8901",
    email: "seba.lagos@gmail.com",
    points: 90,
    tier: "Bronce",
    totalVisits: 2,
    totalSpent: 320,
    lastVisit: new Date(Date.now() - 1000 * 60 * 60 * 24 * 21).toISOString(),
    notes: "Nuevo cliente",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
    preferredBarberId: "barb-4",
    preferredBarberName: "Tomás Benítez",
    hairType: "Corto / Texturizado",
    beveragePreference: "Agua Mineral con Gas",
    bladePreference: "Cuchilla de Seguridad",
    preferredStyle: "Buzz Cut con Degradado",
    loyaltyStamps: 1,
    isVip: false,
    status: "active",
  },
];

export async function GET() {
  const tenantId = await getCurrentTenantId();

  if (!isDbConfigured) {
    return NextResponse.json(MOCK_CLIENTS);
  }

  try {
    const rows = await sql`
      SELECT 
        id, 
        tenant_id as "tenantId",
        name, 
        phone, 
        email, 
        points, 
        tier, 
        total_visits as "totalVisits", 
        total_spent as "totalSpent", 
        last_visit as "lastVisit", 
        notes,
        avatar,
        preferred_barber_id as "preferredBarberId",
        preferred_barber_name as "preferredBarberName",
        hair_type as "hairType",
        beverage_preference as "beveragePreference",
        blade_preference as "bladePreference",
        preferred_style as "preferredStyle",
        loyalty_stamps as "loyaltyStamps",
        is_vip as "isVip",
        status,
        created_at as "createdAt"
      FROM clients 
      WHERE tenant_id = ${tenantId}
      ORDER BY 
        CASE WHEN tier = 'Oro' THEN 1
             WHEN tier = 'Plata' THEN 2
             ELSE 3 END,
        points DESC,
        total_visits DESC
    `;

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(tenantId === "tenant-galanor" ? MOCK_CLIENTS : []);
    }

    return NextResponse.json(rows as Client[]);
  } catch (error) {
    console.error("Error fetching clients from Neon:", error);
    return NextResponse.json(MOCK_CLIENTS);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      phone,
      email,
      notes,
      avatar,
      preferredBarberId,
      preferredBarberName,
      hairType,
      beveragePreference,
      bladePreference,
      preferredStyle,
      points,
      tier,
      loyaltyStamps,
    } = body;
    const tenantId = await getCurrentTenantId();
    const clientId = `cli-${Date.now().toString(36)}`;

    if (!name || !phone) {
      return NextResponse.json(
        { error: "Nombre y teléfono del cliente son requeridos" },
        { status: 400 }
      );
    }

    const defaultAvatar =
      avatar ||
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80";

    const initialTier = tier || "Bronce";
    const initialPoints = Number(points) || 0;
    const initialStamps = Number(loyaltyStamps) || 0;

    if (isDbConfigured) {
      await sql`
        INSERT INTO clients (
          id, tenant_id, name, phone, email, points, tier, total_visits, total_spent, notes,
          avatar, preferred_barber_id, preferred_barber_name, hair_type, beverage_preference,
          blade_preference, preferred_style, loyalty_stamps, is_vip, status, last_visit
        ) VALUES (
          ${clientId}, ${tenantId}, ${name}, ${phone}, ${email || null}, 
          ${initialPoints}, ${initialTier}, 1, 0, ${notes || null},
          ${defaultAvatar}, ${preferredBarberId || null}, ${preferredBarberName || null}, 
          ${hairType || "Normal / Indefinido"}, ${beveragePreference || "Café de Especialidad"},
          ${bladePreference || "Navaja Tradicional"}, ${preferredStyle || "Corte a Medida"}, 
          ${initialStamps}, ${initialTier === "Oro"}, 'active', NOW()
        )
      `;
    }

    const newClient: Client = {
      id: clientId,
      tenantId,
      name,
      phone,
      email: email || undefined,
      points: initialPoints,
      tier: initialTier,
      totalVisits: 1,
      totalSpent: 0,
      notes: notes || undefined,
      avatar: defaultAvatar,
      preferredBarberId: preferredBarberId || undefined,
      preferredBarberName: preferredBarberName || undefined,
      hairType: hairType || "Normal / Indefinido",
      beveragePreference: beveragePreference || "Café de Especialidad",
      bladePreference: bladePreference || "Navaja Tradicional",
      preferredStyle: preferredStyle || "Corte a Medida",
      loyaltyStamps: initialStamps,
      isVip: initialTier === "Oro",
      status: "active",
      lastVisit: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      client: newClient,
    });
  } catch (error) {
    console.error("Error creating client in Neon:", error);
    return NextResponse.json({ error: "Error al registrar cliente" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const {
      id,
      name,
      phone,
      email,
      notes,
      avatar,
      preferredBarberId,
      preferredBarberName,
      hairType,
      beveragePreference,
      bladePreference,
      preferredStyle,
      points,
      tier,
      loyaltyStamps,
      status,
    } = body;

    if (!id) {
      return NextResponse.json({ error: "ID del cliente es requerido" }, { status: 400 });
    }

    if (isDbConfigured) {
      if (name !== undefined) await sql`UPDATE clients SET name = ${name} WHERE id = ${id}`;
      if (phone !== undefined) await sql`UPDATE clients SET phone = ${phone} WHERE id = ${id}`;
      if (email !== undefined) await sql`UPDATE clients SET email = ${email} WHERE id = ${id}`;
      if (notes !== undefined) await sql`UPDATE clients SET notes = ${notes} WHERE id = ${id}`;
      if (avatar !== undefined) await sql`UPDATE clients SET avatar = ${avatar} WHERE id = ${id}`;
      if (preferredBarberId !== undefined) {
        await sql`UPDATE clients SET preferred_barber_id = ${preferredBarberId} WHERE id = ${id}`;
      }
      if (preferredBarberName !== undefined) {
        await sql`UPDATE clients SET preferred_barber_name = ${preferredBarberName} WHERE id = ${id}`;
      }
      if (hairType !== undefined) {
        await sql`UPDATE clients SET hair_type = ${hairType} WHERE id = ${id}`;
      }
      if (beveragePreference !== undefined) {
        await sql`UPDATE clients SET beverage_preference = ${beveragePreference} WHERE id = ${id}`;
      }
      if (bladePreference !== undefined) {
        await sql`UPDATE clients SET blade_preference = ${bladePreference} WHERE id = ${id}`;
      }
      if (preferredStyle !== undefined) {
        await sql`UPDATE clients SET preferred_style = ${preferredStyle} WHERE id = ${id}`;
      }
      if (points !== undefined) {
        await sql`UPDATE clients SET points = ${points} WHERE id = ${id}`;
      }
      if (tier !== undefined) {
        await sql`UPDATE clients SET tier = ${tier}, is_vip = (${tier} = 'Oro') WHERE id = ${id}`;
      }
      if (loyaltyStamps !== undefined) {
        await sql`UPDATE clients SET loyalty_stamps = ${loyaltyStamps} WHERE id = ${id}`;
      }
      if (status !== undefined) {
        await sql`UPDATE clients SET status = ${status} WHERE id = ${id}`;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Cliente actualizado correctamente",
    });
  } catch (error) {
    console.error("Error updating client in Neon:", error);
    return NextResponse.json({ error: "Error al actualizar cliente" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID del cliente es requerido" }, { status: 400 });
    }

    if (isDbConfigured) {
      await sql`UPDATE clients SET status = 'inactive' WHERE id = ${id}`;
    }

    return NextResponse.json({
      success: true,
      message: "Cliente marcado como inactivo correctamente",
    });
  } catch (error) {
    console.error("Error deactivating client in Neon:", error);
    return NextResponse.json({ error: "Error al dar de baja al cliente" }, { status: 500 });
  }
}
