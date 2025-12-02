import React, { createContext, useContext, useState, useEffect } from "react";
import createPlatformService from "@/abstract/PlatformService.js";

const UserContext = createContext(null);

export function UserProvider({ children }) {
    const [userId, setUserId] = useState(null);
    const [firstname, setFirstname] = useState(null);
    const [platform, setPlatform] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const ps = createPlatformService();
        Promise.all([
            ps.getUserId(),
            ps.getFirstname(),
            Promise.resolve(ps.getPlatformName()),
        ]).then(([uid, firstname, plat]) => {
            setUserId(uid);
            setFirstname(firstname);
            setPlatform(plat);
            setLoading(false);
        });
    }, []);

    return (
        <UserContext.Provider value={{ userId, firstname, platform, loading }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    return useContext(UserContext);
}
