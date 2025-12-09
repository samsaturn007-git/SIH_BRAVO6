import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Collapse, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText,
  IconButton 
} from '@mui/material';
import { styled } from '@mui/material/styles';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import LocationCityOutlinedIcon from '@mui/icons-material/LocationCityOutlined';
import FactoryOutlinedIcon from '@mui/icons-material/FactoryOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import { useCity, LocationOption } from '@/contexts/CityContext';
import { useTheme } from '@/contexts/ThemeContext';

const getCategoryIcon = (categoryId: string) => {
  switch (categoryId) {
    case 'delhi-zones':
      return <MapOutlinedIcon sx={{ fontSize: '16px' }} />;
    case 'ncr-cities':
      return <LocationCityOutlinedIcon sx={{ fontSize: '16px' }} />;
    case 'industrial-areas':
      return <FactoryOutlinedIcon sx={{ fontSize: '16px' }} />;
    case 'landfills':
      return <DeleteOutlineIcon sx={{ fontSize: '16px' }} />;
    case 'traffic-corridors':
      return <DirectionsCarOutlinedIcon sx={{ fontSize: '16px' }} />;
    default:
      return <MapOutlinedIcon sx={{ fontSize: '16px' }} />;
  }
};

const SelectorContainer = styled(Box)(({ theme }) => ({
  padding: '16px',
  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
}));

const HeaderButton = styled(ListItemButton)({
  borderRadius: '8px',
  padding: '12px',
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    transform: 'translateX(2px)',
    boxShadow: '0 4px 12px rgba(108, 93, 211, 0.15)',
  },
  '&:active': {
    transform: 'scale(0.98)',
  },
});

const ExpandIcon = styled(ExpandMoreIcon)<{ expanded: boolean }>(({ expanded }) => ({
  color: 'rgba(255, 255, 255, 0.8)',
  transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
  transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
  willChange: 'transform',
}));

const CityList = styled(List)(({ theme }) => ({
  padding: '8px 0',
  marginTop: '8px',
}));

const CategoryItem = styled(ListItemButton)({
  borderRadius: '6px',
  margin: '4px 0',
  padding: '10px 12px',
  backgroundColor: 'transparent',
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    transform: 'translateX(3px)',
    boxShadow: '0 2px 8px rgba(108, 93, 211, 0.1)',
  },
  '&:active': {
    transform: 'scale(0.98)',
  },
});

const CityItem = styled(ListItemButton)<{ selected?: boolean }>(({ theme, selected }) => ({
  borderRadius: '6px',
  margin: '2px 0',
  padding: '6px 12px 6px 24px',
  backgroundColor: selected ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    backgroundColor: selected ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.12)',
    transform: 'translateX(4px)',
    boxShadow: '0 2px 8px rgba(108, 93, 211, 0.12)',
  },
  '&:active': {
    transform: 'scale(0.98) translateX(2px)',
  },
}));

const CategoryText = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'darkMode',
})<{ darkMode?: boolean }>(({ darkMode }) => ({
  color: darkMode ? 'rgba(255, 255, 255, 0.9)' : 'rgba(50, 50, 70, 0.9)',
  fontSize: '0.75rem',
  fontWeight: 600,
  letterSpacing: '0.3px',
}));

const CityText = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'selected' && prop !== 'darkMode',
})<{ selected?: boolean; darkMode?: boolean }>(({ selected, darkMode }) => ({
  color: selected 
    ? (darkMode ? '#ffffff' : '#6C5DD3') 
    : (darkMode ? 'rgba(255, 255, 255, 0.8)' : 'rgba(50, 50, 70, 0.85)'),
  fontSize: '13px',
  fontWeight: selected ? 600 : 400,
  transition: 'all 0.3s ease',
}));

const HeaderText = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'darkMode',
})<{ darkMode?: boolean }>(({ darkMode }) => ({
  color: darkMode ? 'white' : '#1a1a2e',
  fontSize: '0.9rem',
  fontWeight: 500,
}));

const SubHeaderText = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'darkMode',
})<{ darkMode?: boolean }>(({ darkMode }) => ({
  color: darkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(50, 50, 70, 0.7)',
  fontSize: '0.75rem',
}));

interface LocationSelectorProps {
  selectedCity: string;
  onCitySelect: (city: string) => void;
  isCollapsed?: boolean;
}

export function LocationSelector({ selectedCity, onCitySelect, isCollapsed = false }: LocationSelectorProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<{ [key: string]: boolean }>({});
  const { locationCategories } = useCity();
  const { isDarkMode } = useTheme();
  
  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const getSelectedLocationLabel = () => {
    for (const category of locationCategories) {
      if (category.children) {
        const found = category.children.find(child => child.id === selectedCity);
        if (found) return found.label;
      }
    }
    return 'Select Location';
  };
  
  const selectedLocationLabel = getSelectedLocationLabel();

  if (isCollapsed) {
    return (
      <SelectorContainer>
        <IconButton 
          size="small" 
          sx={{ 
            color: 'rgba(255, 255, 255, 0.8)',
            background: 'rgba(255, 255, 255, 0.1)',
            '&:hover': { background: 'rgba(255, 255, 255, 0.2)' }
          }}
        >
          <LocationOnOutlinedIcon />
        </IconButton>
      </SelectorContainer>
    );
  }

  return (
    <SelectorContainer>
      <HeaderButton onClick={() => setIsExpanded(!isExpanded)}>
        <ListItemIcon sx={{ minWidth: '32px' }}>
          <LocationOnOutlinedIcon sx={{ color: isDarkMode ? 'rgba(255, 255, 255, 0.8)' : 'rgba(108, 93, 211, 0.8)', fontSize: '20px' }} />
        </ListItemIcon>
        <ListItemText
          primary={<HeaderText darkMode={isDarkMode}>{selectedLocationLabel}</HeaderText>}
          secondary={<SubHeaderText darkMode={isDarkMode}>Delhi NCR Region</SubHeaderText>}
        />
        <ExpandIcon expanded={isExpanded} />
      </HeaderButton>
      
      <Collapse in={isExpanded} timeout={250}>
        <Box sx={{ maxHeight: '400px', overflowY: 'auto', overflowX: 'hidden' }}>
          <CityList>
            {locationCategories.map((category) => (
              <React.Fragment key={category.id}>
                <CategoryItem onClick={() => toggleCategory(category.id)}>
                  <ListItemIcon sx={{ minWidth: '28px', color: isDarkMode ? 'rgba(255, 255, 255, 0.8)' : 'rgba(108, 93, 211, 0.8)' }}>
                    {getCategoryIcon(category.id)}
                  </ListItemIcon>
                  <ListItemText
                    primary={<CategoryText darkMode={isDarkMode}>{category.label}</CategoryText>}
                  />
                  <ChevronRightIcon 
                    sx={{ 
                      color: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(108, 93, 211, 0.7)',
                      fontSize: '18px',
                      transform: expandedCategories[category.id] ? 'rotate(90deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      willChange: 'transform'
                    }} 
                  />
                </CategoryItem>
                
                <Collapse in={expandedCategories[category.id]} timeout={200} unmountOnExit>
                  <List sx={{ pl: 1 }}>
                    {category.children?.map((location) => (
                      <CityItem
                        key={location.id}
                        selected={selectedCity === location.id}
                        onClick={() => {
                          onCitySelect(location.id);
                          setIsExpanded(false);
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: '20px' }}>
                          {selectedCity === location.id ? (
                            <RadioButtonCheckedIcon sx={{ color: isDarkMode ? '#ffffff' : '#6C5DD3', fontSize: '14px' }} />
                          ) : (
                            <RadioButtonUncheckedIcon sx={{ color: isDarkMode ? 'rgba(255, 255, 255, 0.5)' : 'rgba(108, 93, 211, 0.5)', fontSize: '14px' }} />
                          )}
                        </ListItemIcon>
                        <ListItemText
                          primary={<CityText selected={selectedCity === location.id} darkMode={isDarkMode}>{location.label}</CityText>}
                        />
                      </CityItem>
                    ))}
                  </List>
                </Collapse>
              </React.Fragment>
            ))}
          </CityList>
        </Box>
      </Collapse>
    </SelectorContainer>
  );
}
