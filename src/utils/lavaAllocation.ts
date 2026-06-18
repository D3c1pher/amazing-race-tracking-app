export interface OpportunityAllocationBounds {
  minimumSeconds: number;
  maximumSeconds: number;
}

export function getOpportunityAllocationBounds(
  totalSeconds: number,
  opportunityCount: number,
): OpportunityAllocationBounds {
  const averageSeconds = totalSeconds / opportunityCount;

  return {
    minimumSeconds: Math.max(1, Math.floor(averageSeconds * 0.4)),
    maximumSeconds: Math.max(1, Math.ceil(averageSeconds * 1.6)),
  };
}

export function generateBalancedDurations(
  totalSeconds: number,
  opportunityCount: number,
  random: () => number = Math.random,
): number[] {
  if (!Number.isInteger(totalSeconds) || totalSeconds < 1) {
    throw new Error('Total time must be a positive whole number of seconds.');
  }

  if (!Number.isInteger(opportunityCount) || opportunityCount < 1) {
    throw new Error('Opportunity count must be a positive whole number.');
  }

  if (totalSeconds < opportunityCount) {
    throw new Error('Total time must allow at least one second per opportunity.');
  }

  const { minimumSeconds, maximumSeconds } = getOpportunityAllocationBounds(
    totalSeconds,
    opportunityCount,
  );
  const durations: number[] = [];
  let remainingSeconds = totalSeconds;

  for (let index = 0; index < opportunityCount - 1; index += 1) {
    const remainingSlots = opportunityCount - index - 1;
    const lowestFeasible = Math.max(
      minimumSeconds,
      remainingSeconds - remainingSlots * maximumSeconds,
    );
    const highestFeasible = Math.min(
      maximumSeconds,
      remainingSeconds - remainingSlots * minimumSeconds,
    );
    const randomValue = Math.min(0.999999999, Math.max(0, random()));
    const duration = lowestFeasible
      + Math.floor(randomValue * (highestFeasible - lowestFeasible + 1));

    durations.push(duration);
    remainingSeconds -= duration;
  }

  durations.push(remainingSeconds);

  for (let index = durations.length - 1; index > 0; index -= 1) {
    const randomValue = Math.min(0.999999999, Math.max(0, random()));
    const swapIndex = Math.floor(randomValue * (index + 1));
    [durations[index], durations[swapIndex]] = [durations[swapIndex], durations[index]];
  }

  return durations;
}
