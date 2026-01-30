import React, { useEffect, useState } from "react";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Chip,
} from "@mui/material";
import { Business as BusinessIcon } from "@mui/icons-material";
import { clubService } from "../../services/club.service";
import { Club } from "../../types";

interface ClubFilterProps {
  value: string;
  onChange: (clubId: string) => void;
  showAllOption?: boolean;
  showNoClubOption?: boolean;
  size?: "small" | "medium";
}

const ClubFilter: React.FC<ClubFilterProps> = ({
  value,
  onChange,
  showAllOption = true,
  showNoClubOption = true,
  size = "medium",
}) => {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadClubs();
  }, []);

  const loadClubs = async () => {
    try {
      setLoading(true);
      const clubsData = await clubService.getAll();
      setClubs(clubsData.clubs || []);
    } catch (err: any) {
      console.error("Error loading clubs:", err);
    } finally {
      setLoading(false);
    }
  };

  const getClubName = (clubId: string) => {
    if (clubId === "all") return "All Clubs";
    if (clubId === "no_club") return "No Club";
    const club = clubs.find(c => c.id === clubId);
    return club ? club.name : "Unknown Club";
  };

  return (
    <FormControl size={size} sx={{ minWidth: 180 }}>
      <InputLabel>Club</InputLabel>
      <Select
        value={value}
        label="Club"
        onChange={(e) => onChange(e.target.value)}
        disabled={loading}
        renderValue={(selected) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <BusinessIcon sx={{ fontSize: 16 }} />
            {getClubName(selected)}
          </Box>
        )}
      >
        {showAllOption && (
          <MenuItem value="all">
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <BusinessIcon sx={{ fontSize: 16 }} />
              All Clubs
            </Box>
          </MenuItem>
        )}
        
        {showNoClubOption && (
          <MenuItem value="no_club">
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <BusinessIcon sx={{ fontSize: 16 }} />
              No Club
            </Box>
          </MenuItem>
        )}

        {clubs.map((club) => (
          <MenuItem key={club.id} value={club.id}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <BusinessIcon sx={{ fontSize: 16 }} />
              {club.name}
              {club.city && ` (${club.city})`}
            </Box>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default ClubFilter;