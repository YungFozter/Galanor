import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { MOCK_SERVICES } from "@/data/mockData";
import { Service } from "@/types/barbershop";


export async function GET() {
  if (!isDbConfigured) {
    return NextResponse.json(MOCK_SERVICES);
  }

  try {
    const rows = await sql`
      SELECT 
        id, 
        name, 
        description, 
        duration_minutes as "durationMinutes", 
        price, 
        category, 
        popular 
      FROM services 
      ORDER BY price ASC
    `;

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(MOCK_SERVICES);
    }

    return NextResponse.json(rows as Service[]);
  } catch (error) {
    console.error("Error fetching services from Neon:", error);
    return NextResponse.json(MOCK_SERVICES);
  }
}

