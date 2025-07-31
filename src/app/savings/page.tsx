"use client";

import { useState } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Grid,
  Icon,
  Badge,
  Input
} from "@once-ui-system/core";

interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string;
  category: string;
  color: string;
  priority: 'high' | 'medium' | 'low';
  autoSave: boolean;
  monthlyContribution: number;
}

const savingsGoals: SavingsGoal[] = [
  {
    id: '1',
    name: 'Emergency Fund',
    target: 10000,
    current: 7250,
    deadline: '2024-12-31',
    category: 'Emergency',
    color: 'danger',
    priority: 'high',
    autoSave: true,
    monthlyContribution: 500
  },
  {
    id: '2',
    name: 'New Car',
    target: 25000,
    current: 8500,
    deadline: '2025-06-15',
    category: 'Transportation',
    color: 'info',
    priority: 'medium',
    autoSave: true,
    monthlyContribution: 750
  },
  {
    id: '3',
    name: 'Vacation to Japan',
    target: 5000,
    current: 2100,
    deadline: '2024-08-01',
    category: 'Travel',
    color: 'accent',
    priority: 'medium',
    autoSave: false,
    monthlyContribution: 400
  },
  {
    id: '4',
    name: 'House Down Payment',
    target: 75000,
    current: 15300,
    deadline: '2026-03-01',
    category: 'Real Estate',
    color: 'success',
    priority: 'high',
    autoSave: true,
    monthlyContribution: 1200
  }
];

export default function SavingsGoals() {
  const [showNewGoal, setShowNewGoal] = useState(false);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [newGoalDeadline, setNewGoalDeadline] = useState('');
  const [newGoalCategory, setNewGoalCategory] = useState('');

  const totalSaved = savingsGoals.reduce((sum, goal) => sum + goal.current, 0);
  const totalTarget = savingsGoals.reduce((sum, goal) => sum + goal.target, 0);
  const totalProgress = (totalSaved / totalTarget) * 100;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'success';
    if (progress >= 50) return 'warning';
    return 'info';
  };

  const getDaysRemaining = (deadline: string) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getRequiredMonthlyContribution = (goal: SavingsGoal) => {
    const remaining = goal.target - goal.current;
    const daysRemaining = getDaysRemaining(goal.deadline);
    const monthsRemaining = Math.max(1, daysRemaining / 30);
    return remaining / monthsRemaining;
  };

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Savings Goals
        </Heading>
        <Flex gap="s">
          <Button 
            variant="secondary"
            onClick={() => setShowNewGoal(!showNewGoal)}
          >
            {showNewGoal ? 'Cancel' : 'New Goal'}
          </Button>
          <Button href="/dashboard" variant="secondary">
            Back to Dashboard
          </Button>
        </Flex>
      </Flex>

      {/* Overall Progress */}
      <Card padding="xl" fillWidth style={{ 
        background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
        border: '1px solid var(--success-border-medium)'
      }}>
        <Grid columns="3" gap="xl" fillWidth>
          <Flex direction="column" gap="m">
            <Text variant="body-default-m" color="success-medium">Total Saved</Text>
            <Heading variant="display-strong-l" color="success-strong">
              {formatCurrency(totalSaved)}
            </Heading>
            <Text variant="body-default-s" color="success-medium">
              {totalProgress.toFixed(1)}% of total goals
            </Text>
          </Flex>

          <Flex direction="column" gap="m">
            <Text variant="body-default-m" color="success-medium">Total Target</Text>
            <Heading variant="display-strong-l" color="success-strong">
              {formatCurrency(totalTarget)}
            </Heading>
            <Text variant="body-default-s" color="success-medium">
              Across {savingsGoals.length} active goals
            </Text>
          </Flex>

          <Flex direction="column" gap="m">
            <Text variant="body-default-m" color="success-medium">Monthly Auto-Save</Text>
            <Heading variant="display-strong-l" color="success-strong">
              {formatCurrency(savingsGoals.reduce((sum, goal) => sum + (goal.autoSave ? goal.monthlyContribution : 0), 0))}
            </Heading>
            <Text variant="body-default-s" color="success-medium">
              {savingsGoals.filter(goal => goal.autoSave).length} goals with auto-save
            </Text>
          </Flex>
        </Grid>
      </Card>

      {/* New Goal Form */}
      {showNewGoal && (
        <Card padding="xl" fillWidth>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Create New Savings Goal</Heading>
            <Grid columns="2" gap="l" fillWidth>
              <Flex direction="column" gap="m">
                <Input
                  id="goalName"
                  type="text"
                  label="Goal Name"
                  placeholder="e.g., Emergency Fund, Vacation"
                  value={newGoalName}
                  onChange={(e) => setNewGoalName(e.target.value)}
                />
                <Input
                  id="goalTarget"
                  type="number"
                  label="Target Amount"
                  placeholder="$0"
                  value={newGoalTarget}
                  onChange={(e) => setNewGoalTarget(e.target.value)}
                />
              </Flex>
              <Flex direction="column" gap="m">
                <Input
                  id="goalDeadline"
                  type="date"
                  label="Target Date"
                  value={newGoalDeadline}
                  onChange={(e) => setNewGoalDeadline(e.target.value)}
                />
                <div>
                  <Text variant="body-default-s" color="neutral-medium" style={{ marginBottom: '8px', display: 'block' }}>
                    Category
                  </Text>
                  <select
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid var(--neutral-border-medium)',
                      borderRadius: '8px',
                      backgroundColor: 'var(--neutral-background-medium)',
                      color: 'var(--neutral-on-background-strong)',
                      fontSize: '14px'
                    }}
                    value={newGoalCategory}
                    onChange={(e) => setNewGoalCategory(e.target.value)}
                  >
                    <option value="">Select category</option>
                    <option value="Emergency">Emergency</option>
                    <option value="Travel">Travel</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Real Estate">Real Estate</option>
                    <option value="Education">Education</option>
                    <option value="Technology">Technology</option>
                    <option value="Health">Health</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </Flex>
            </Grid>
            <Flex gap="s">
              <Button variant="primary">
                Create Goal
              </Button>
              <Button variant="secondary" onClick={() => setShowNewGoal(false)}>
                Cancel
              </Button>
            </Flex>
          </Flex>
        </Card>
      )}

      {/* Savings Goals List */}
      <Flex direction="column" gap="m">
        <Flex horizontal="between" vertical="center">
          <Heading variant="heading-strong-m">Your Goals</Heading>
          <Flex gap="s">
            <Button variant="tertiary" size="s">
              Sort by Progress
            </Button>
            <Button variant="tertiary" size="s">
              Sort by Deadline
            </Button>
          </Flex>
        </Flex>

        <Grid columns="2" gap="m" fillWidth>
          {savingsGoals.map((goal) => {
            const progress = (goal.current / goal.target) * 100;
            const daysRemaining = getDaysRemaining(goal.deadline);
            const requiredMonthly = getRequiredMonthlyContribution(goal);
            const progressColor = getProgressColor(progress);

            return (
              <Card 
                key={goal.id}
                padding="l" 
                fillWidth
                style={{ 
                  border: `1px solid var(--${goal.color}-border-medium)`,
                  transition: 'all 0.2s ease'
                }}
              >
                <Flex direction="column" gap="m">
                  <Flex horizontal="between" vertical="center">
                    <Flex gap="s" vertical="center">
                      <Icon 
                        name={
                          goal.category === 'Emergency' ? 'shield' :
                          goal.category === 'Travel' ? 'flight' :
                          goal.category === 'Transportation' ? 'directions_car' :
                          goal.category === 'Real Estate' ? 'home' :
                          'savings'
                        } 
                        size="m" 
                        color={`${goal.color}-medium`} 
                      />
                      <Flex direction="column" gap="xs">
                        <Text variant="body-default-m" weight="strong">{goal.name}</Text>
                        <Badge background={`${goal.color}-alpha-weak` as any} color={`${goal.color}-medium` as any}>
                          {goal.category}
                        </Badge>
                      </Flex>
                    </Flex>
                    <Badge 
                      background={`${goal.priority === 'high' ? 'danger' : goal.priority === 'medium' ? 'warning' : 'info'}-alpha-weak`}
                      color={`${goal.priority === 'high' ? 'danger' : goal.priority === 'medium' ? 'warning' : 'info'}-medium`}
                    >
                      {goal.priority} priority
                    </Badge>
                  </Flex>

                  <Flex direction="column" gap="s">
                    <Flex horizontal="between" vertical="center">
                      <Text variant="body-default-s" color="neutral-medium">Progress</Text>
                      <Text variant="body-default-s" weight="strong">
                        {formatCurrency(goal.current)} / {formatCurrency(goal.target)}
                      </Text>
                    </Flex>
                    
                    <div style={{ 
                      width: '100%', 
                      height: '8px', 
                      backgroundColor: 'var(--neutral-alpha-weak)', 
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{ 
                        width: `${Math.min(progress, 100)}%`, 
                        height: '100%', 
                        background: `var(--${progressColor}-medium)`,
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                    
                    <Flex horizontal="between" vertical="center">
                      <Text variant="body-default-xs" color={`${progressColor}-medium`}>
                        {progress.toFixed(1)}% complete
                      </Text>
                      <Text variant="body-default-xs" color="neutral-medium">
                        {daysRemaining > 0 ? `${daysRemaining} days left` : 'Overdue'}
                      </Text>
                    </Flex>
                  </Flex>

                  <Flex direction="column" gap="s">
                    <Flex horizontal="between" vertical="center">
                      <Text variant="body-default-s" color="neutral-medium">Target Date</Text>
                      <Text variant="body-default-s">{formatDate(goal.deadline)}</Text>
                    </Flex>
                    
                    <Flex horizontal="between" vertical="center">
                      <Text variant="body-default-s" color="neutral-medium">Current Contribution</Text>
                      <Flex gap="xs" vertical="center">
                        <Text variant="body-default-s">{formatCurrency(goal.monthlyContribution)}/month</Text>
                        {goal.autoSave && (
                          <Icon name="autorenew" size="xs" color="success-medium" />
                        )}
                      </Flex>
                    </Flex>
                    
                    {requiredMonthly > goal.monthlyContribution && (
                      <Flex horizontal="between" vertical="center">
                        <Text variant="body-default-s" color="warning-medium">Suggested</Text>
                        <Text variant="body-default-s" color="warning-medium">
                          {formatCurrency(requiredMonthly)}/month
                        </Text>
                      </Flex>
                    )}
                  </Flex>

                  <Flex gap="s">
                    <Button variant="primary" size="s">
                      Add Money
                    </Button>
                    <Button variant="secondary" size="s">
                      Edit Goal
                    </Button>
                    {!goal.autoSave && (
                      <Button variant="tertiary" size="s">
                        Enable Auto-Save
                      </Button>
                    )}
                  </Flex>
                </Flex>
              </Card>
            );
          })}
        </Grid>
      </Flex>

      {/* Savings Tips */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Smart Savings Tips</Heading>
          <Grid columns="3" gap="m" fillWidth>
            <Card padding="l" style={{ 
              background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--info-alpha-weak) 100%)',
              border: '1px solid var(--success-border-medium)'
            }}>
              <Flex direction="column" gap="s">
                <Icon name="lightbulb" size="m" color="success-medium" />
                <Text variant="body-default-s" weight="strong" color="success-strong">
                  Automate Your Savings
                </Text>
                <Text variant="body-default-xs" color="success-medium">
                  Set up automatic transfers to reach your goals without thinking about it.
                </Text>
              </Flex>
            </Card>

            <Card padding="l" style={{ 
              background: 'linear-gradient(135deg, var(--info-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
              border: '1px solid var(--info-border-medium)'
            }}>
              <Flex direction="column" gap="s">
                <Icon name="target" size="m" color="info-medium" />
                <Text variant="body-default-s" weight="strong" color="info-strong">
                  Use the 50/30/20 Rule
                </Text>
                <Text variant="body-default-xs" color="info-medium">
                  Allocate 50% needs, 30% wants, 20% savings and debt repayment.
                </Text>
              </Flex>
            </Card>

            <Card padding="l" style={{ 
              background: 'linear-gradient(135deg, var(--accent-alpha-weak) 0%, var(--warning-alpha-weak) 100%)',
              border: '1px solid var(--accent-border-medium)'
            }}>
              <Flex direction="column" gap="s">
                <Icon name="trending_up" size="m" color="accent-medium" />
                <Text variant="body-default-s" weight="strong" color="accent-strong">
                  High-Yield Savings
                </Text>
                <Text variant="body-default-xs" color="accent-medium">
                  Earn 4.5% APY on your savings goals with our premium accounts.
                </Text>
              </Flex>
            </Card>
          </Grid>
        </Flex>
      </Card>

      {/* Achievements */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Savings Achievements</Heading>
          <Grid columns="4" gap="m" fillWidth>
            {[
              { title: 'First Goal', desc: 'Created your first savings goal', achieved: true, icon: 'flag' },
              { title: 'Consistent Saver', desc: 'Saved for 3 months straight', achieved: true, icon: 'calendar_today' },
              { title: 'Goal Crusher', desc: 'Completed a savings goal', achieved: false, icon: 'emoji_events' },
              { title: 'Emergency Ready', desc: '$10k emergency fund', achieved: false, icon: 'shield' }
            ].map((achievement, index) => (
              <Card 
                key={index}
                padding="m" 
                style={{ 
                  border: `1px solid var(--${achievement.achieved ? 'success' : 'neutral'}-border-medium)`,
                  opacity: achievement.achieved ? 1 : 0.6
                }}
              >
                <Flex direction="column" gap="s" horizontal="center">
                  <Icon 
                    name={achievement.icon} 
                    size="l" 
                    color={achievement.achieved ? 'success-medium' : 'neutral-medium'} 
                  />
                  <Text 
                    variant="body-default-s" 
                    weight="strong" 
                    align="center"
                    color={achievement.achieved ? 'success-strong' : 'neutral-medium'}
                  >
                    {achievement.title}
                  </Text>
                  <Text 
                    variant="body-default-xs" 
                    align="center" 
                    color={achievement.achieved ? 'success-medium' : 'neutral-weak'}
                  >
                    {achievement.desc}
                  </Text>
                  {achievement.achieved && (
                    <Badge background="success-alpha-weak" color="success-medium">
                      Unlocked
                    </Badge>
                  )}
                </Flex>
              </Card>
            ))}
          </Grid>
        </Flex>
      </Card>
    </Flex>
  );
}
