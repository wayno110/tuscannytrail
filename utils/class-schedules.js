/**
 * Class Schedule Data
 * Filtered schedules for each class type
 */

const CLASS_SCHEDULES = {
  'SLIDERS': {
    'Monday': ['9:00 AM - 10:00 AM'],
    'Tuesday': ['9:00 AM - 10:00 AM'],
    'Wednesday': ['9:00 AM - 10:00 AM'],
    'Thursday': ['9:00 AM - 10:00 AM'],
    'Friday': ['9:00 AM - 9:45 AM'],
    'Saturday': ['9:00 AM - 10:00 AM'],
    'Sunday': ['9:00 AM - 10:00 AM']
  },
  'CRAWLERS': {
    'Monday': ['10:00 AM - 11:00 AM'],
    'Tuesday': ['10:00 AM - 11:00 AM'],
    'Wednesday': ['10:00 AM - 11:00 AM'],
    'Thursday': ['10:00 AM - 11:00 AM'],
    'Friday': ['10:00 AM - 10:45 AM'],
    'Saturday': ['9:00 AM - 10:00 AM'],
    'Sunday': ['9:00 AM - 10:00 AM']
  },
  'GLIDERS': {
    'Monday': ['9:00 AM - 10:00 AM', '11:00 AM - 12:00 PM'],
    'Tuesday': ['9:00 AM - 10:00 AM'],
    'Wednesday': ['10:00 AM - 11:00 AM'],
    'Thursday': ['10:00 AM - 11:00 AM'],
    'Friday': ['9:00 AM - 9:45 AM'],
    'Saturday': ['10:00 AM - 11:00 AM'],
    'Sunday': ['10:00 AM - 11:00 AM']
  },
  'GALLOPING TWOS': {
    'Monday': ['2:00 PM - 3:00 PM'],
    'Tuesday': ['11:00 AM - 12:00 PM'],
    'Wednesday': ['11:00 AM - 12:00 PM'],
    'Thursday': ['11:00 AM - 12:00 PM'],
    'Friday': ['11:00 AM - 11:45 AM'],
    'Saturday': ['11:00 AM - 12:00 PM'],
    'Sunday': ['11:00 AM - 12:00 PM']
  },
  'POWER KIDS': {
    'Monday': ['3:00 PM - 4:00 PM'],
    'Tuesday': ['2:00 PM - 3:00 PM'],
    'Wednesday': ['2:00 PM - 3:00 PM'],
    'Thursday': ['2:00 PM - 3:00 PM'],
    'Friday': ['2:00 PM - 2:45 PM'],
    'Saturday': ['2:00 PM - 3:00 PM'],
    'Sunday': ['2:00 PM - 3:00 PM']
  },
  'POWER GYMNASTICS': {
    'Monday': ['4:45 PM - 5:45 PM'],
    'Tuesday': ['4:45 PM - 5:45 PM'],
    'Wednesday': ['4:45 PM - 5:45 PM'],
    'Thursday': ['4:45 PM - 5:45 PM'],
    'Friday': ['3:00 PM - 3:45 PM'],
    'Saturday': ['3:00 PM - 4:00 PM'],
    'Sunday': ['3:00 PM - 4:00 PM']
  },
  'SUPER POWER GYMNASTICS': {
    'Monday': ['4:45 PM - 5:45 PM'],
    'Tuesday': ['4:45 PM - 5:45 PM'],
    'Wednesday': ['4:45 PM - 5:45 PM'],
    'Thursday': ['4:45 PM - 5:45 PM'],
    'Friday': ['4:00 PM - 4:45 PM'],
    'Saturday': ['4:00 PM - 5:00 PM'],
    'Sunday': ['4:00 PM - 5:00 PM']
  }
};

/**
 * Get filtered schedule for a specific class
 */
function getFilteredSchedule(className) {
  if (!CLASS_SCHEDULES[className]) {
    return null;
  }
  
  const schedule = CLASS_SCHEDULES[className];
  let response = `📅 *${className} Class Schedule*\n\n*UE Square (Central)*\n\n`;
  
  // Weekdays
  response += `*Monday - Friday:*\n`;
  ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].forEach(day => {
    if (schedule[day] && schedule[day].length > 0) {
      response += `• *${day}:* ${schedule[day].join(', ')}\n`;
    }
  });
  
  // Weekend
  response += `\n*Saturday - Sunday:*\n`;
  ['Saturday', 'Sunday'].forEach(day => {
    if (schedule[day] && schedule[day].length > 0) {
      response += `• *${day}:* ${schedule[day].join(', ')}\n`;
    }
  });
  
  response += `\n*Dairy Farm (West)*\nSimilar schedule with slight variations.\n\n`;
  response += `Would you like to:\n`;
  response += `1️⃣ Book a Trial Class\n`;
  response += `3️⃣ View Pricing\n\n`;
  response += `4️⃣ Back to Main Menu`;
  
  return response;
}

module.exports = {
  CLASS_SCHEDULES,
  getFilteredSchedule
};
