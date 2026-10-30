import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { Tenant } from "@/types/models";

export async function GET() {
  if (!isDbConfigured) {
    return NextResponse.json([
      {
        id: "tenant-galanor",
        slug: "galanor",
        name: "Galanor Barber Studio",
        phone: "+591 72125280",
        address: "Av. San Martín, Equipetrol",
        city: "Santa Cruz, Bolivia",
        chairsCount: 5,
      },
    ]);
  }

  try {
    const rows = await sql`
      SELECT 
        id, 
        slug, 
        name, 
        phone, 
        address, 
        city, 
        chairs_count as "chairsCount",
        created_at as "createdAt"
      FROM tenants
      ORDER BY created_at ASC
    `;

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json([
        {
          id: "tenant-galanor",
          slug: "galanor",
          name: "Galanor Barber Studio",
          phone: "+591 72125280",
          address: "Av. San Martín, Equipetrol",
          city: "Santa Cruz, Bolivia",
          chairsCount: 5,
        },
      ]);
    }

    return NextResponse.json(rows as Tenant[]);
  } catch (error) {
    console.error("Error fetching tenants:", error);
    return NextResponse.json([]);
  }
}

