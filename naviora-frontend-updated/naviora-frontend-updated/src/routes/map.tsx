import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { Circle, CircleMarker, Map as LeafletMap } from "leaflet";
import { Download, LocateFixed, MapPin, Wifi, WifiOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Offline Maps — Naviora" },
      {
        name: "description",
        content: "Explore destinations and download maps for offline use while you travel.",
      },
      { property: "og:title", content: "Offline Maps — Naviora" },
      {
        property: "og:description",
        content: "Explore destinations and save map areas for your Naviora trips.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MapPage,
});

type MapPreset = { id?: string; name: string; lat: number; lng: number; zoom: number };
type MapRegion = { id: string; name: string; latitude: number; longitude: number; zoom: number };
type MapCacheResponse = {
  id: string;
  regionName: string;
  latitude: number;
  longitude: number;
  zoom: number;
  estimatedTileCount: number;
  requestedAt: string;
};

const DEFAULT_PRESETS: MapPreset[] = [
  { id: "bali", name: "Bali", lat: -8.4095, lng: 115.1889, zoom: 10 },
  { id: "kyoto", name: "Kyoto", lat: 35.0116, lng: 135.7681, zoom: 12 },
  { id: "paris", name: "Paris", lat: 48.8566, lng: 2.3522, zoom: 12 },
  { id: "jaipur", name: "Jaipur", lat: 26.9124, lng: 75.7873, zoom: 12 },
  { id: "reykjavik", name: "Reykjavík", lat: 64.1466, lng: -21.9426, zoom: 11 },
];
const DEFAULT_CURRENT = DEFAULT_PRESETS[0] ?? {
  name: "Bali",
  lat: -8.4095,
  lng: 115.1889,
  zoom: 10,
};

type Saved = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  zoom: number;
  tiles: number;
  savedAt: string;
};

function MapPage() {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<LeafletMap | null>(null);
  const locationMarker = useRef<CircleMarker | null>(null);
  const accuracyCircle = useRef<Circle | null>(null);
  const locationWatch = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(true);
  const [trackingLocation, setTrackingLocation] = useState(false);
  const [locationReady, setLocationReady] = useState(false);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [query, setQuery] = useState("");
  const [presets, setPresets] = useState<MapPreset[]>(DEFAULT_PRESETS);
  const [current, setCurrent] = useState<MapPreset>(DEFAULT_CURRENT);

  useEffect(() => {
    let active = true;
    void apiRequest<MapRegion[]>("/api/maps/regions")
      .then((rows) => {
        if (!active || rows.length === 0) return;
        const regions = rows.map((row) => ({
          id: row.id,
          name: row.name,
          lat: row.latitude,
          lng: row.longitude,
          zoom: row.zoom,
        }));
        setPresets(regions);
        setCurrent(regions[0] ?? DEFAULT_CURRENT);
      })
      .catch((error) =>
        toast.error(error instanceof Error ? error.message : "Unable to load map regions"),
      );
    return () => {
      active = false;
    };
  }, []);

  // Track online status
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true),
      off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  // Load saved
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("naviora.offlineMaps") || "[]");
      setSaved(s);
    } catch {}
  }, []);

  // Init Leaflet (client only)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (typeof window === "undefined") return;
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }
      const L = await import("leaflet");
      if (cancelled || !mapRef.current) return;
      const map = L.map(mapRef.current).setView([current.lat, current.lng], current.zoom);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
        maxZoom: 19,
      }).addTo(map);
      leafletMap.current = map;
      setReady(true);
    })();
    return () => {
      cancelled = true;
      leafletMap.current?.remove();
      leafletMap.current = null;
      locationMarker.current = null;
      accuracyCircle.current = null;
    };
  }, []);

  useEffect(
    () => () => {
      if (locationWatch.current !== null && typeof navigator !== "undefined") {
        navigator.geolocation.clearWatch(locationWatch.current);
      }
    },
    [],
  );

  const goTo = (p: MapPreset) => {
    setCurrent(p);
    leafletMap.current?.setView([p.lat, p.lng], p.zoom);
  };

  const toggleLiveLocation = () => {
    if (locationWatch.current !== null) {
      navigator.geolocation.clearWatch(locationWatch.current);
      locationWatch.current = null;
      setTrackingLocation(false);
      toast.info("Live location paused");
      return;
    }

    if (!navigator.geolocation) {
      toast.error("Location is not available in this browser");
      return;
    }

    setTrackingLocation(true);
    locationWatch.current = navigator.geolocation.watchPosition(
      async ({ coords }) => {
        const map = leafletMap.current;
        if (!map) return;

        const L = await import("leaflet");
        const point: [number, number] = [coords.latitude, coords.longitude];
        const firstFix = locationMarker.current === null;

        if (firstFix) {
          map.flyTo(point, Math.max(map.getZoom(), 14), { animate: true, duration: 0.6 });
          locationMarker.current = L.circleMarker(point, {
            radius: 8,
            color: "var(--background)",
            fillColor: "var(--primary)",
            fillOpacity: 1,
            weight: 3,
          })
            .addTo(map)
            .bindPopup("Your live location");
          accuracyCircle.current = L.circle(point, {
            radius: coords.accuracy,
            color: "var(--primary)",
            fillColor: "var(--primary)",
            fillOpacity: 0.12,
            weight: 1,
          }).addTo(map);
          setLocationReady(true);
          toast.success("Live location is on");
        } else {
          locationMarker.current?.setLatLng(point);
          accuracyCircle.current?.setLatLng(point).setRadius(coords.accuracy);
        }

        setCurrent({
          name: "Current location",
          lat: coords.latitude,
          lng: coords.longitude,
          zoom: map.getZoom(),
        });
      },
      (error) => {
        locationWatch.current = null;
        setTrackingLocation(false);
        setLocationReady(false);
        const message =
          error.code === error.PERMISSION_DENIED
            ? "Allow location access in your browser to use live location"
            : "Could not get your location. Please try again.";
        toast.error(message);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );
  };

  const saveOffline = async () => {
    if (!leafletMap.current) return;
    const center = leafletMap.current.getCenter();
    const zoom = leafletMap.current.getZoom();
    try {
      const manifest = await apiRequest<MapCacheResponse>("/api/maps/download-cache", {
        method: "POST",
        body: {
          regionId: presets.find((preset) => preset.name === current.name)?.id,
          name: current.name,
          latitude: center.lat,
          longitude: center.lng,
          zoom,
        },
      });
      const entry: Saved = {
        id: manifest.id,
        name: manifest.regionName,
        lat: manifest.latitude,
        lng: manifest.longitude,
        zoom: manifest.zoom,
        tiles: manifest.estimatedTileCount,
        savedAt: manifest.requestedAt,
      };
      const next = [entry, ...saved].slice(0, 20);
      setSaved(next);
      localStorage.setItem("naviora.offlineMaps", JSON.stringify(next));
      toast.success(`Saved ${entry.name} map request (${entry.tiles} estimated tiles)`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save map request");
    }
  };

  const removeSaved = (id: string) => {
    const next = saved.filter((s) => s.id !== id);
    setSaved(next);
    localStorage.setItem("naviora.offlineMaps", JSON.stringify(next));
  };

  const searchLocation = async () => {
    if (!query.trim()) return;
    try {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
      );
      const data = await r.json();
      if (data[0]) {
        const p = {
          name: query,
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          zoom: 12,
        };
        goTo(p);
      } else toast.error("Not found");
    } catch {
      toast.error("Search failed");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:flex-wrap sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-extrabold sm:text-4xl">Maps</h1>
          <p className="mt-1 text-muted-foreground">
            Explore real locations and save view requests. Map tiles require internet.
          </p>
        </div>
        <div
          className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${online ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"}`}
        >
          {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          {online ? "Online" : "Offline"}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-4">
          <div className="rounded-3xl border bg-card p-4 shadow-card">
            <div className="flex gap-2">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchLocation()}
                placeholder="Search place…"
              />
              <Button onClick={searchLocation} size="sm">
                Go
              </Button>
            </div>
            <p className="mt-3 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Quick picks
            </p>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((p) => (
                <button
                  key={p.name}
                  onClick={() => goTo(p)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium ${current.name === p.name ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40"}`}
                >
                  <MapPin className="mr-1 inline h-3 w-3" />
                  {p.name}
                </button>
              ))}
            </div>
            <Button
              onClick={saveOffline}
              className="mt-4 w-full rounded-full bg-[image:var(--gradient-brand)] shadow-glow"
            >
              <Download className="mr-1.5 h-4 w-4" /> Save view request
            </Button>
          </div>

          <div className="rounded-3xl border bg-card p-4 shadow-card">
            <h2 className="font-display text-sm font-bold">Saved view requests</h2>
            <div className="mt-3 space-y-2">
              {saved.length === 0 && (
                <p className="text-xs text-muted-foreground">No saved view requests yet.</p>
              )}
              {saved.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl bg-muted/40 p-2.5"
                >
                  <button
                    onClick={() => {
                      leafletMap.current?.setView([s.lat, s.lng], s.zoom);
                    }}
                    className="text-left"
                  >
                    <p className="text-sm font-semibold">{s.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {s.tiles} tiles · {new Date(s.savedAt).toLocaleDateString()}
                    </p>
                  </button>
                  <button
                    onClick={() => removeSaved(s.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="relative h-[min(68vh,560px)] min-h-[420px] overflow-hidden rounded-xl border shadow-card sm:h-[560px]">
          <div ref={mapRef} className="h-full w-full" />
          {ready && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleLiveLocation}
              aria-pressed={trackingLocation}
              className="absolute right-4 top-4 z-[500] gap-2 bg-background/95 shadow-card backdrop-blur"
            >
              <LocateFixed className="h-4 w-4" />
              <span>
                {trackingLocation
                  ? locationReady
                    ? "Stop live location"
                    : "Locating…"
                  : "Current location"}
              </span>
            </Button>
          )}
          {!ready && (
            <div className="absolute inset-0 grid place-items-center bg-muted text-sm text-muted-foreground">
              Loading map…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
