import { cookies } from "next/headers";
import { sql, isDbConfigured } from "@/lib/db";
import { Tenant } from "@/types/models";

export const DEFAULT_TENANT_ID = "tenant-galanor";
export const DEFAULT_TENANT_SLUG = "galanor";

export async function getCurrentTenantId(): Promise<string> {
  try {
    const cookieStore = await cookies();
    const tenantId = cookieStore.get("galanor_tenant_id")?.value;
    if (tenantId) return tenantId;
  } catch {
    // If called outside server request context
  }
  return DEFAULT_TENANT_ID;
}

export async function getCurrentTenant(): Promise<Tenant | null> {
  const tenantId = await getCurrentTenantId();

  if (!isDbConfigured) {
    return {
      id: DEFAULT_TENANT_ID,
      slug: DEFAULT_TENANT_SLUG,
      name: "Galanor Barber Studio",
      ownerEmail: "admin@galanor.cl",
      phone: "+56 9 8452 1190",
      address: "Av. Apoquindo 4500, Local 12",
      city: "Las Condes, Santiago",
      chairsCount: 5,
    };
  }

  try {
    const rows = await sql`
      SELECT 
        id, 
        slug, 
        name, 
        owner_email as "ownerEmail", 
        phone, 
        address, 
        city, 
        chairs_count as "chairsCount", 
        settings 
      FROM tenants 
      WHERE id = ${tenantId} OR slug = ${tenantId}
      LIMIT 1
    `;

    if (Array.isArray(rows) && rows.length > 0) {
      return rows[0] as Tenant;
    }
  } catch (error) {
    console.error("Error fetching current tenant:", error);
  }

  return {
    id: DEFAULT_TENANT_ID,
    slug: DEFAULT_TENANT_SLUG,
    name: "Galanor Barber Studio",
    ownerEmail: "admin@galanor.cl",
    phone: "+56 9 8452 1190",
    address: "Av. Apoquindo 4500, Local 12",
    city: "Las Condes, Santiago",
    chairsCount: 5,
  };
}

