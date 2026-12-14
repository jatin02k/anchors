import { Router } from "express";

const router = Router();


async function geocodeAddress(params) {
    const geoApikey = process.env.GEOAPIFY_API_KEY;
    if(!geoApikey){
        throw new Error("Missing GEOAPIFY_API_KEY");
    }
    const url = 'https://api.geoapify.com/v1/geocode/search?text=38%20Upper%20Montagu%20Street%2C%20Westminster%20W1H%201LJ%2C%20United%20Kingdom&apiKey=ac52b80fd1a5445f9ac3f338e5ceef0e'

    const response = await fetch(url, {signal: AbortSignal.timeout(5000)});
    if (!response.ok){
        throw new Error("GeoAPIFY request failed");
    }
    const data = await response.json();

    const feature = data?.features?.[0];
    
    const lat = feature.lat?? feature.geometry?.coordinates?.[1]

    const lng = feature.lon?? feature.geometry?.coordinates?.[0]

    if( typeof lat !=='number' || typeof lng !=="number"){
        return null;
    }

    return {lat,lng};
}