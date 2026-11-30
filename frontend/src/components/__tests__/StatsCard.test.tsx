import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StatsCard from '../StatsCard';
import { DollarSign } from 'lucide-react';

describe('StatsCard', () => {
  it('renders title and value correctly', () => {
    render(<StatsCard title="Revenue" value="$10,000" icon={DollarSign} />);
    
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(screen.getByText('$10,000')).toBeInTheDocument();
  });

  it('renders with trend information', () => {
    render(
      <StatsCard 
        title="Revenue" 
        value="$10,000" 
        icon={DollarSign}
        trend="+15.3%"
        trendUp={true}
      />
    );
    
    expect(screen.getByText('+15.3%')).toBeInTheDocument();
  });

  it('renders without trend information', () => {
    const { container } = render(
      <StatsCard title="Revenue" value="$10,000" icon={DollarSign} />
    );
    
    expect(container.textContent).not.toContain('%');
  });
});
