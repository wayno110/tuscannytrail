/**
 * Complete Class Schedule Data for Both Locations
 * Based on PowerKidsGymClassSchedule_UESquare.md and PowerKidsGymClassSchedule_DairyFarm.md
 * Effective Date: 01 Jan 2025
 */

const LOCATION_SCHEDULES = {
  'UE Square': {
    address: '81 Clemenceau Avenue, #02-12, UE Square, Singapore 239917',
    phone: '+65 9157 0864',
    classes: {
      'SLIDERS': {
        ageRange: '6-10 months',
        schedule: {
          'Monday': ['9:00-9:45'],
          'Wednesday': ['9:00-9:45', '2:30-3:15'],
          'Thursday': ['9:00-9:45'],
          'Saturday': ['2:15-3:00']
        }
      },
      'CRAWLERS': {
        ageRange: '11-17 months',
        schedule: {
          'Monday': ['9:00-9:45', '10:00-10:45'],
          'Tuesday': ['10:15-11:00'],
          'Wednesday': ['9:00-9:45', '2:30-3:15'],
          'Thursday': ['9:00-9:45'],
          'Friday': ['9:00-9:45'],
          'Saturday': ['2:15-3:00']
        }
      },
      'GLIDERS': {
        ageRange: '18 months - 2.5 years',
        schedule: {
          'Tuesday': ['9:00-10:00'],
          'Wednesday': ['10:00-11:00'],
          'Thursday': ['10:00-11:00', '3:30-4:30'],
          'Friday': ['10:00-11:00', '3:30-4:30'],
          'Saturday': ['9:00-10:00']
        }
      },
      'GALLOPING TWOS': {
        ageRange: '2-3 years',
        schedule: {
          'Tuesday': ['3:30-4:30'],
          'Thursday': ['3:30-4:30'],
          'Friday': ['4:45-5:45'],
          'Saturday': ['3:15-4:15']
        }
      },
      'POWER CLIMBERS': {
        ageRange: '3-5 years',
        schedule: {
          'Monday': ['3:30-4:30'],
          'Tuesday': ['4:45-5:45'],
          'Wednesday': ['3:30-4:30'],
          'Thursday': ['4:45-5:45'],
          'Saturday': ['4:30-5:30']
        }
      },
      'POWER GYMNASTICS': {
        ageRange: '4.5-6 years',
        schedule: {
          'Monday': ['4:45-5:45'],
          'Wednesday': ['4:45-5:45'],
          'Saturday': ['10:15-11:15']
        }
      },
      'SUPER POWER GYMNASTICS': {
        ageRange: '5.5-10 years',
        schedule: {
          'Monday': ['4:45-5:45'],
          'Wednesday': ['4:45-5:45'],
          'Saturday': ['11:30-12:30']
        }
      },
      'OPEN GYM': {
        ageRange: '6 months - 10 years',
        schedule: {
          'Monday': ['11:15-12:15'],
          'Tuesday': ['11:15-12:15'],
          'Wednesday': ['11:15-12:15'],
          'Thursday': ['11:15-12:15'],
          'Friday': ['11:15-12:15', '2:15-3:15']
        }
      }
    }
  },
  'Dairy Farm': {
    address: '4 Dairy Farm Lane, #01-10, Singapore 677622',
    phone: '+65 9728 2817',
    classes: {
      'SLIDERS': {
        ageRange: '6-10 months',
        schedule: {
          'Monday': ['9:00-9:45'],
          'Wednesday': ['9:00-9:45', '2:30-3:15'],
          'Thursday': ['9:00-9:45'],
          'Saturday': ['2:15-3:00']
        }
      },
      'CRAWLERS': {
        ageRange: '11-17 months',
        schedule: {
          'Monday': ['9:00-9:45', '10:00-10:45'],
          'Tuesday': ['10:15-11:00'],
          'Wednesday': ['9:00-9:45', '2:30-3:15'],
          'Thursday': ['9:00-9:45'],
          'Friday': ['9:00-9:45'],
          'Saturday': ['2:15-3:00']
        }
      },
      'GLIDERS': {
        ageRange: '18 months - 2.5 years',
        schedule: {
          'Tuesday': ['9:00-10:00'],
          'Wednesday': ['10:00-11:00'],
          'Thursday': ['10:00-11:00', '3:30-4:30'],
          'Friday': ['10:00-11:00', '3:30-4:30'],
          'Saturday': ['9:00-10:00']
        }
      },
      'GALLOPING TWOS': {
        ageRange: '2-3 years',
        schedule: {
          'Tuesday': ['3:30-4:30'],
          'Thursday': ['3:30-4:30'],
          'Friday': ['4:45-5:45'],
          'Saturday': ['3:15-4:15']
        }
      },
      'POWER CLIMBERS': {
        ageRange: '3-5 years',
        schedule: {
          'Monday': ['3:30-4:30'],
          'Tuesday': ['4:45-5:45'],
          'Wednesday': ['3:30-4:30'],
          'Thursday': ['4:45-5:45'],
          'Saturday': ['4:30-5:30']
        }
      },
      'POWER GYMNASTICS': {
        ageRange: '5-10 years',
        schedule: {
          'Wednesday': ['6:45-7:45'],
          'Saturday': ['10:15-11:15']
        }
      },
      'SUPER POWER GYMNASTICS': {
        ageRange: '5.5-10 years',
        schedule: {
          'Wednesday': ['4:45-5:45'],
          'Saturday': ['11:30-12:30']
        }
      },
      'OPEN GYM': {
        ageRange: '4 months - 10 years',
        schedule: {
          'Monday': ['11:15-12:15'],
          'Tuesday': ['11:15-12:15'],
          'Wednesday': ['11:15-12:15'],
          'Thursday': ['11:15-12:15'],
          'Friday': ['11:15-12:15', '2:15-3:15']
        }
      }
    }
  }
};

/**
 * Get all available locations
 */
function getLocations() {
  return Object.keys(LOCATION_SCHEDULES);
}

/**
 * Get location details
 */
function getLocationDetails(location) {
  return LOCATION_SCHEDULES[location];
}

/**
 * Get all classes available at a location
 */
function getClassesAtLocation(location) {
  const locationData = LOCATION_SCHEDULES[location];
  if (!locationData) return [];
  
  return Object.keys(locationData.classes);
}

/**
 * Get days when a class is available at a location
 */
function getDaysForClass(location, className) {
  const locationData = LOCATION_SCHEDULES[location];
  if (!locationData || !locationData.classes[className]) return [];
  
  return Object.keys(locationData.classes[className].schedule);
}

/**
 * Get time slots for a class on a specific day at a location
 */
function getTimeSlotsForClass(location, className, day) {
  const locationData = LOCATION_SCHEDULES[location];
  if (!locationData || !locationData.classes[className]) return [];
  
  const schedule = locationData.classes[className].schedule[day];
  return schedule || [];
}

/**
 * Get class age range
 */
function getClassAgeRange(location, className) {
  const locationData = LOCATION_SCHEDULES[location];
  if (!locationData || !locationData.classes[className]) return null;
  
  return locationData.classes[className].ageRange;
}

/**
 * Format time for display (convert 24h to 12h format)
 */
function formatTime(time) {
  // Input: "9:00-9:45" or "14:30-15:30"
  const [start, end] = time.split('-');
  
  const formatSingle = (t) => {
    const [hours, minutes] = t.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : (hours === 0 ? 12 : hours);
    return `${displayHours}:${minutes.toString().padStart(2, '0')}${period}`;
  };
  
  return `${formatSingle(start)} - ${formatSingle(end)}`;
}

/**
 * Get formatted schedule for display
 */
function getFormattedSchedule(location, className) {
  const locationData = LOCATION_SCHEDULES[location];
  if (!locationData || !locationData.classes[className]) return null;
  
  const classData = locationData.classes[className];
  let response = `📅 *${className}* (${classData.ageRange})\n`;
  response += `📍 ${locationData.address}\n\n`;
  
  const days = Object.keys(classData.schedule);
  days.forEach(day => {
    const times = classData.schedule[day];
    response += `*${day}:*\n`;
    times.forEach(time => {
      response += `  • ${formatTime(time)}\n`;
    });
  });
  
  return response;
}

module.exports = {
  LOCATION_SCHEDULES,
  getLocations,
  getLocationDetails,
  getClassesAtLocation,
  getDaysForClass,
  getTimeSlotsForClass,
  getClassAgeRange,
  formatTime,
  getFormattedSchedule
};
