import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { MOCK_BARBERS } from "@/data/mockData";
import { Barber } from "@/types/barbershop";


export async function GET() {
  if (!isDbConfigured) {
    return NextResponse.json(MOCK_BARBERS);
  }

  try {
    const rows = await sql`
      SELECT 
        id, 
        name, 
        role, 
        experience_years as "experienceYears", 
        rating::float, 
        review_count as "reviewCount", 
        avatar, 
        specialties, 
        bio 
      FROM barbers 
      ORDER BY rating DESC
    `;

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(MOCK_BARBERS);
    }

    return NextResponse.json(rows as Barber[]);
  } catch (error) {
    console.error("Error fetching barbers from Neon:", error);
    return NextResponse.json(MOCK_BARBERS);
  }
}

