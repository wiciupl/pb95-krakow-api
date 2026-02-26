export default async function handler(req, res) {
  try {
    const response = await fetch(
      "https://www.autocentrum.pl/paliwa/ceny-paliw/malopolskie/pb/?szukaj=krakow",
      {
        headers: {
          "User-Agent": "Mozilla/5.0"
        }
      }
    );

    const html = await response.text();

    const regex = /<tr[\s\S]*?<\/tr>/g;
    const blocks = html.match(regex);

    let stations = [];

    if (blocks) {
      for (let block of blocks) {
        const nameMatch = block.match(/class="station-name"[^>]*>([^<]+)</);
        const addressMatch = block.match(/class="station-address"[^>]*>([^<]+)</);
        const priceMatch = block.match(/(\d,\d{2})\s*zł/);

        if (nameMatch && priceMatch) {
          stations.push({
            name: nameMatch[1].trim(),
            address: addressMatch ? addressMatch[1].trim() : "",
            price: parseFloat(priceMatch[1].replace(",", "."))
          });
        }
      }
    }

    stations.sort((a,b)=>a.price-b.price);

    res.status(200).json({
      updated: new Date(),
      stations: stations.slice(0,3)
    });

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch data" });
  }
}
