import { describe, expect, it } from "vitest";
import {
  normalizeRsvpStatus,
  parseGuestsCsv,
} from "@/server/guests/csv-parser";

describe("parseGuestsCsv", () => {
  it("maps flexible header aliases and strips UTF-8 BOM with CRLF endings", () => {
    const csv =
      "\uFEFFGuest,Mobile,Email,WA,Table,Diet,Status\r\n" +
      "Dr. Kamrul Hasan,+8801711223344,Kamrul@Example.com,+8801711223344,VIP-1,Halal only,confirmed\r\n" +
      "Nusrat Jahan,01812345678,nusrat@example.com,,T-04,Vegetarian,maybe\r\n";

    const result = parseGuestsCsv(csv);

    expect(result.errors).toEqual([]);
    expect(result.truncated).toBe(false);
    expect(result.rows).toHaveLength(2);

    expect(result.rows[0]).toEqual({
      fullName: "Dr. Kamrul Hasan",
      phone: "+8801711223344",
      email: "kamrul@example.com",
      whatsapp: "+8801711223344",
      tableNo: "VIP-1",
      dietaryNotes: "Halal only",
      rsvpStatus: "ATTENDING",
    });

    expect(result.rows[1]).toEqual({
      fullName: "Nusrat Jahan",
      phone: "01812345678",
      email: "nusrat@example.com",
      tableNo: "T-04",
      dietaryNotes: "Vegetarian",
      rsvpStatus: "MAYBE",
    });
  });

  it("handles RFC-4180 quoted fields with commas and escaped double quotes", () => {
    const csv = [
      'fullName,phone,tableNo,dietaryNotes,rsvpStatus',
      '"Rahman, Dr. Mahfuzur",+8801711001122,VIP-2,"No peanuts, no shellfish, prefers ""mild"" spice",ATTENDING',
      '"Afrin, Sadia",+8801912556677,"Table 3, Wing A","Gluten-free, vegan",DECLINED',
    ].join("\n");

    const result = parseGuestsCsv(csv);

    expect(result.errors).toEqual([]);
    expect(result.truncated).toBe(false);
    expect(result.rows).toHaveLength(2);

    expect(result.rows[0].fullName).toBe("Rahman, Dr. Mahfuzur");
    expect(result.rows[0].dietaryNotes).toBe(
      'No peanuts, no shellfish, prefers "mild" spice'
    );
    expect(result.rows[0].rsvpStatus).toBe("ATTENDING");

    expect(result.rows[1].fullName).toBe("Afrin, Sadia");
    expect(result.rows[1].tableNo).toBe("Table 3, Wing A");
    expect(result.rows[1].dietaryNotes).toBe("Gluten-free, vegan");
    expect(result.rows[1].rsvpStatus).toBe("DECLINED");
  });

  it("reports row-level errors for missing fullName or invalid email while keeping valid rows", () => {
    const csv = [
      "name,phone,email,status",
      "Farhana Islam,+8801711111111,farhana@example.com,YES",
      ",+8801722222222,noname@example.com,INVITED",
      "A,+8801733333333,short@example.com,INVITED",
      "Tanvir Ahmed,+8801744444444,bad-email-format,ATTENDING",
      "Nafis Chowdhury,+8801755555555,nafis@example.com,NO",
    ].join("\n");

    const result = parseGuestsCsv(csv);

    expect(result.rows).toHaveLength(2);
    expect(result.rows.map((r) => r.fullName)).toEqual([
      "Farhana Islam",
      "Nafis Chowdhury",
    ]);

    expect(result.errors).toHaveLength(3);
    expect(result.errors[0].row).toBe(3);
    expect(result.errors[0].message.toLowerCase()).toContain("fullname");
    expect(result.errors[1].row).toBe(4);
    expect(result.errors[2].row).toBe(5);
    expect(result.errors[2].message.toLowerCase()).toContain("email");
  });

  it("returns an error when input is empty or missing a guest name column", () => {
    const empty = parseGuestsCsv("   \n  ");
    expect(empty.rows).toEqual([]);
    expect(empty.errors).toHaveLength(1);

    const noNameCol = parseGuestsCsv("phone,email\n+8801711111111,a@b.com");
    expect(noNameCol.rows).toEqual([]);
    expect(noNameCol.errors).toHaveLength(1);
    expect(noNameCol.errors[0].message.toLowerCase()).toContain("name");
  });

  it("normalizes RSVP statuses across common aliases and defaults unknown values to INVITED", () => {
    expect(normalizeRsvpStatus("yes")).toBe("ATTENDING");
    expect(normalizeRsvpStatus("Confirmed")).toBe("ATTENDING");
    expect(normalizeRsvpStatus("going")).toBe("ATTENDING");
    expect(normalizeRsvpStatus("no")).toBe("DECLINED");
    expect(normalizeRsvpStatus("not attending")).toBe("DECLINED");
    expect(normalizeRsvpStatus("regret")).toBe("DECLINED");
    expect(normalizeRsvpStatus("tentative")).toBe("MAYBE");
    expect(normalizeRsvpStatus("unsure")).toBe("MAYBE");
    expect(normalizeRsvpStatus("pending")).toBe("INVITED");
    expect(normalizeRsvpStatus("")).toBe("INVITED");
    expect(normalizeRsvpStatus(undefined)).toBe("INVITED");
    expect(normalizeRsvpStatus("unknown-value")).toBe("INVITED");
  });

  it("enforces maxRows truncation cap and hard-caps at 2000 rows", () => {
    const smallLines = ["fullName,status"];
    for (let i = 1; i <= 10; i += 1) {
      smallLines.push(`Guest ${i},ATTENDING`);
    }

    const cappedSmall = parseGuestsCsv(smallLines.join("\n"), 5);
    expect(cappedSmall.truncated).toBe(true);
    expect(cappedSmall.rows).toHaveLength(5);
    expect(cappedSmall.rows[4].fullName).toBe("Guest 5");

    const largeLines = ["fullName"];
    for (let i = 1; i <= 2050; i += 1) {
      largeLines.push(`Guest Number ${i}`);
    }

    const cappedMax = parseGuestsCsv(largeLines.join("\n"), 5000);
    expect(cappedMax.truncated).toBe(true);
    expect(cappedMax.rows).toHaveLength(2000);
  });
});
